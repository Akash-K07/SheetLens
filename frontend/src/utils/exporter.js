import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Trigger File Download in Browser
 */
const downloadBlob = (content, filename, contentType) => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Export to CSV (.csv)
 */
export const exportToCSV = (data, filename = 'sheetlens_cleaned_data.csv') => {
  if (!data || data.length === 0) return;
  const csv = Papa.unparse(data);
  downloadBlob(csv, filename, 'text/csv;charset=utf-8;');
};

/**
 * Export to Excel Workbook (.xlsx)
 */
export const exportToExcel = (data, filename = 'sheetlens_cleaned_data.xlsx') => {
  if (!data || data.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Cleaned Data');
  XLSX.writeFile(workbook, filename);
};

/**
 * Export to JSON (.json)
 */
export const exportToJSON = (data, filename = 'sheetlens_cleaned_data.json') => {
  if (!data || data.length === 0) return;
  const jsonString = JSON.stringify(data, null, 2);
  downloadBlob(jsonString, filename, 'application/json');
};

/**
 * Sanitize SQL Identifiers (Table & Column Names)
 */
const sanitizeIdentifier = (rawName) => {
  if (!rawName) return 'unnamed_col';
  let clean = String(rawName)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
  
  if (!clean || /^[0-9]/.test(clean)) {
    clean = `col_${clean || 'field'}`;
  }
  return clean;
};

/**
 * Escape Strings safely for MySQL 8+
 */
const escapeSQLString = (str) => {
  if (str === null || str === undefined) return 'NULL';
  const val = String(str);
  const escaped = val
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/\u0000/g, '\\0')
    .replace(/\u001a/g, '\\Z');
  return `'${escaped}'`;
};

/**
 * Infer Column SQL Data Type and Constraints
 */
const inferColumnDefinition = (rows, rawColName, cleanColName) => {
  let isInt = true;
  let isBigInt = false;
  let isFloat = true;
  let isBool = true;
  let isDate = true;
  let nullCount = 0;
  let maxLen = 0;
  const total = rows.length;
  const uniqueVals = new Set();

  for (let i = 0; i < total; i++) {
    const val = rows[i][rawColName];
    if (val === null || val === undefined || String(val).trim() === '') {
      nullCount++;
      continue;
    }

    const strVal = String(val).trim();
    if (strVal.length > maxLen) maxLen = strVal.length;
    uniqueVals.add(strVal);

    // Number check
    const num = Number(strVal);
    if (isNaN(num)) {
      isInt = false;
      isFloat = false;
    } else {
      if (!Number.isInteger(num)) {
        isInt = false;
      } else if (num > 2147483647 || num < -2147483648) {
        isBigInt = true;
      }
    }

    // Boolean check
    const lower = strVal.toLowerCase();
    if (!['true', 'false', '1', '0', 'yes', 'no', 'y', 'n'].includes(lower)) {
      isBool = false;
    }

    // Date check
    if (isDate) {
      const parsedDate = Date.parse(strVal);
      if (isNaN(parsedDate) || strVal.length < 6 || !(/[-/:T]/.test(strVal))) {
        isDate = false;
      }
    }
  }

  const nonNullCount = total - nullCount;
  const isNotNull = nullCount === 0;

  let sqlType = 'VARCHAR(255)';

  if (nonNullCount === 0) {
    sqlType = 'VARCHAR(255)';
  } else if (isBool && nonNullCount > 0) {
    sqlType = 'TINYINT(1)';
  } else if (isInt) {
    sqlType = isBigInt ? 'BIGINT' : 'INT';
  } else if (isFloat) {
    sqlType = 'DECIMAL(12,2)';
  } else if (isDate) {
    sqlType = maxLen > 10 ? 'DATETIME' : 'DATE';
  } else {
    if (maxLen <= 64) sqlType = 'VARCHAR(64)';
    else if (maxLen <= 128) sqlType = 'VARCHAR(128)';
    else if (maxLen <= 255) sqlType = 'VARCHAR(255)';
    else if (maxLen <= 512) sqlType = 'VARCHAR(512)';
    else sqlType = 'TEXT';
  }

  // Primary Key Candidate Check
  const isPrimaryKeyCandidate = 
    uniqueVals.size === total && 
    isNotNull && 
    (cleanColName === 'id' || cleanColName.endsWith('_id') || cleanColName === 'pk');

  return {
    rawName: rawColName,
    cleanName: cleanColName,
    sqlType,
    isNotNull,
    isPrimaryKeyCandidate
  };
};

/**
 * Format Value for SQL INSERT statement
 */
const formatSQLValue = (val, sqlType) => {
  if (val === null || val === undefined || String(val).trim() === '') {
    return 'NULL';
  }

  const strVal = String(val).trim();

  if (sqlType === 'TINYINT(1)') {
    const lower = strVal.toLowerCase();
    if (['true', '1', 'yes', 'y'].includes(lower)) return '1';
    if (['false', '0', 'no', 'n'].includes(lower)) return '0';
    return '0';
  }

  if (sqlType === 'INT' || sqlType === 'BIGINT') {
    const num = parseInt(strVal, 10);
    return isNaN(num) ? 'NULL' : String(num);
  }

  if (sqlType === 'DECIMAL(12,2)') {
    const num = parseFloat(strVal);
    return isNaN(num) ? 'NULL' : num.toFixed(2);
  }

  if (sqlType === 'DATE') {
    const d = new Date(strVal);
    if (isNaN(d.getTime())) return escapeSQLString(strVal);
    return `'${d.toISOString().slice(0, 10)}'`;
  }

  if (sqlType === 'DATETIME') {
    const d = new Date(strVal);
    if (isNaN(d.getTime())) return escapeSQLString(strVal);
    return `'${d.toISOString().slice(0, 19).replace('T', ' ')}'`;
  }

  return escapeSQLString(strVal);
};

/**
 * Production-Ready SQL Script Exporter (MySQL 8+ Compatible)
 */
export const exportToSQL = (data, rawTableName = 'dataset', filename = 'sheetlens_cleaned_data.sql', activeFileName = '') => {
  if (!data || data.length === 0) return;

  const rawColumns = Object.keys(data[0]);
  const cleanTableName = sanitizeIdentifier(rawTableName || 'sheetlens_dataset');
  const now = new Date().toISOString();

  // Column Inferences
  const columnDefs = rawColumns.map(col => {
    const cleanColName = sanitizeIdentifier(col);
    return inferColumnDefinition(data, col, cleanColName);
  });

  // Ensure unique clean column names
  const colNameCounts = new Map();
  columnDefs.forEach(def => {
    const count = colNameCounts.get(def.cleanName) || 0;
    colNameCounts.set(def.cleanName, count + 1);
    if (count > 0) {
      def.cleanName = `${def.cleanName}_${count}`;
    }
  });

  let primaryKeyCol = columnDefs.find(def => def.isPrimaryKeyCandidate);
  let hasAutoIncrementPk = false;

  if (!primaryKeyCol) {
    hasAutoIncrementPk = true;
  }

  const sqlLines = [];

  // HEADER & ENVIRONMENT CONFIGURATION
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- SheetLens Production Database Export`);
  sqlLines.push(`-- Generator: SheetLens Engine v2.0 (Client-Side Privacy Preserving)`);
  sqlLines.push(`-- Source File: ${activeFileName || rawTableName || 'Uploaded Dataset'}`);
  sqlLines.push(`-- Generated At: ${now}`);
  sqlLines.push(`-- Target SQL Dialect: MySQL 8.0+ / MariaDB / phpMyAdmin Compatible`);
  sqlLines.push(`-- Total Records: ${data.length.toLocaleString()}`);
  sqlLines.push(`-- Total Fields: ${columnDefs.length}`);
  sqlLines.push(`-- ============================================================================\n`);

  sqlLines.push(`-- SET SESSION PARAMETERS & UTILITIES`);
  sqlLines.push(`SET NAMES utf8mb4;`);
  sqlLines.push(`SET FOREIGN_KEY_CHECKS = 0;`);
  sqlLines.push(`SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";`);
  sqlLines.push(`SET time_zone = "+00:00";\n`);

  sqlLines.push(`-- SQL USER VARIABLES`);
  sqlLines.push(`SET @import_date = '${now.slice(0, 19).replace('T', ' ')}';`);
  sqlLines.push(`SET @table_name  = '${cleanTableName}';`);
  sqlLines.push(`SET @total_rows  = ${data.length};\n`);

  // TCL - START
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- TRANSACTION CONTROL LANGUAGE (TCL) - START`);
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`START TRANSACTION;\n`);

  // DDL - CREATE TABLE
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- DATA DEFINITION LANGUAGE (DDL) - SCHEMA DEFINITION`);
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`DROP TABLE IF EXISTS \`${cleanTableName}\`;\n`);

  sqlLines.push(`CREATE TABLE \`${cleanTableName}\` (`);

  const tableFieldsLines = [];

  if (hasAutoIncrementPk) {
    tableFieldsLines.push(`  \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY`);
  }

  columnDefs.forEach(def => {
    let line = `  \`${def.cleanName}\` ${def.sqlType}`;
    if (def.isNotNull) {
      line += ` NOT NULL`;
    } else {
      line += ` DEFAULT NULL`;
    }

    if (!hasAutoIncrementPk && primaryKeyCol && primaryKeyCol.cleanName === def.cleanName) {
      line += ` PRIMARY KEY`;
    }

    tableFieldsLines.push(line);
  });

  const indexCandidates = columnDefs.filter(d => d.sqlType !== 'TEXT' && (!primaryKeyCol || primaryKeyCol.cleanName !== d.cleanName)).slice(0, 2);
  indexCandidates.forEach(idx => {
    tableFieldsLines.push(`  KEY \`idx_${cleanTableName}_${idx.cleanName}\` (\`${idx.cleanName}\`)`);
  });

  sqlLines.push(tableFieldsLines.join(',\n'));
  sqlLines.push(`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Exported by SheetLens';\n`);

  // DML - BULK INSERTS
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- DATA MANIPULATION LANGUAGE (DML) - BULK DATA INSERTS`);
  sqlLines.push(`-- ============================================================================`);

  const cleanColList = columnDefs.map(d => `\`${d.cleanName}\``).join(', ');
  const chunkSize = 100;

  for (let i = 0; i < data.length; i += chunkSize) {
    const chunk = data.slice(i, i + chunkSize);
    sqlLines.push(`INSERT INTO \`${cleanTableName}\` (${cleanColList}) VALUES`);

    const valueRows = chunk.map(row => {
      const vals = columnDefs.map(def => formatSQLValue(row[def.rawName], def.sqlType));
      return `(${vals.join(', ')})`;
    });

    sqlLines.push(valueRows.join(',\n') + ';');
  }

  sqlLines.push('');

  // DCL - TEMPLATES
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- DATA CONTROL LANGUAGE (DCL) - TEMPLATES (UNCOMMENT TO EXECUTE)`);
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- GRANT SELECT, INSERT, UPDATE, DELETE ON \`${cleanTableName}\` TO 'app_user'@'localhost';`);
  sqlLines.push(`-- REVOKE ALL PRIVILEGES ON \`${cleanTableName}\` FROM 'app_user'@'localhost';`);
  sqlLines.push(`-- FLUSH PRIVILEGES;\n`);

  // TCL - COMMIT
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`-- TRANSACTION CONTROL LANGUAGE (TCL) - COMMIT TRANSACTION`);
  sqlLines.push(`-- ============================================================================`);
  sqlLines.push(`COMMIT;`);
  sqlLines.push(`SET FOREIGN_KEY_CHECKS = 1;`);
  sqlLines.push(`-- END OF FILE`);

  const fullSQLContent = sqlLines.join('\n');
  downloadBlob(fullSQLContent, filename, 'text/plain;charset=utf-8;');
};
