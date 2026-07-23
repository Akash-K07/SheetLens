import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Parse CSV File
 */
export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        resolve({
          data: results.data,
          fields: results.meta.fields || Object.keys(results.data[0] || {})
        });
      },
      error: (err) => reject(err)
    });
  });
};

/**
 * Parse Excel File (.xlsx, .xls)
 */
export const parseExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target.result;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const data = XLSX.utils.sheet_to_json(worksheet, { defval: null });
        const fields = data.length > 0 ? Object.keys(data[0]) : [];
        resolve({ data, fields });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Compute detailed Data Quality Metrics
 */
export const analyzeDataQuality = (rows = []) => {
  if (!rows || rows.length === 0) {
    return {
      totalRows: 0,
      totalColumns: 0,
      totalCells: 0,
      missingCells: 0,
      fillRate: 100,
      qualityScore: 100,
      columns: [],
      issuesCount: 0,
      duplicatesCount: 0
    };
  }

  const fields = Object.keys(rows[0] || {});
  const totalRows = rows.length;
  const totalColumns = fields.length;
  const totalCells = totalRows * totalColumns;
  let missingCells = 0;

  // Check duplicates
  const rowStrings = rows.map(r => JSON.stringify(r));
  const uniqueRowStrings = new Set(rowStrings);
  const duplicatesCount = totalRows - uniqueRowStrings.size;

  const columnStats = fields.map(field => {
    let nullCount = 0;
    const values = [];
    const typeCounts = { number: 0, string: 0, boolean: 0, date: 0, null: 0 };

    rows.forEach(r => {
      const val = r[field];
      if (val === null || val === undefined || val === '' || (typeof val === 'number' && isNaN(val))) {
        nullCount++;
        missingCells++;
        typeCounts.null++;
      } else {
        values.push(val);
        const t = typeof val;
        if (t === 'number') typeCounts.number++;
        else if (t === 'boolean') typeCounts.boolean++;
        else if (val instanceof Date || (typeof val === 'string' && !isNaN(Date.parse(val)) && val.length > 5 && (val.includes('-') || val.includes('/')))) {
          typeCounts.date++;
        } else {
          typeCounts.string++;
        }
      }
    });

    // Inferred Type
    let inferredType = 'string';
    let maxCount = 0;
    Object.entries(typeCounts).forEach(([t, count]) => {
      if (t !== 'null' && count > maxCount) {
        maxCount = count;
        inferredType = t;
      }
    });

    const uniqueValuesCount = new Set(values).size;
    const nullPercentage = Math.round((nullCount / totalRows) * 100);

    // Outlier calculation for numbers
    let outliersCount = 0;
    if (inferredType === 'number' && values.length >= 4) {
      const numericVals = values.filter(v => typeof v === 'number').sort((a, b) => a - b);
      const q1 = numericVals[Math.floor(numericVals.length * 0.25)];
      const q3 = numericVals[Math.floor(numericVals.length * 0.75)];
      const iqr = q3 - q1;
      const lower = q1 - 1.5 * iqr;
      const upper = q3 + 1.5 * iqr;
      outliersCount = numericVals.filter(v => v < lower || v > upper).length;
    }

    return {
      name: field,
      type: inferredType,
      nullCount,
      nullPercentage,
      uniqueValuesCount,
      outliersCount,
      sampleValues: values.slice(0, 3)
    };
  });

  const fillRate = Math.round(((totalCells - missingCells) / (totalCells || 1)) * 100);

  // Quality Score Calculation
  // Deductions: Missing rate, Duplicate rate, Outlier rate
  const missingDeduction = (missingCells / (totalCells || 1)) * 40;
  const duplicateDeduction = (duplicatesCount / (totalRows || 1)) * 30;
  const qualityScore = Math.max(0, Math.min(100, Math.round(100 - missingDeduction - duplicateDeduction)));

  const issuesCount = columnStats.reduce((acc, col) => acc + (col.nullCount > 0 ? 1 : 0) + (col.outliersCount > 0 ? 1 : 0), 0) + (duplicatesCount > 0 ? 1 : 0);

  return {
    totalRows,
    totalColumns,
    totalCells,
    missingCells,
    fillRate,
    qualityScore,
    duplicatesCount,
    issuesCount,
    columns: columnStats
  };
};

/**
 * Data Cleaning Operations
 */
export const cleanData = (rows = [], action, payload = {}) => {
  if (!rows || rows.length === 0) return rows;
  let updated = [...rows];

  switch (action) {
    case 'REMOVE_DUPLICATES': {
      const seen = new Set();
      updated = updated.filter(row => {
        const key = JSON.stringify(row);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      break;
    }
    case 'FILL_NULLS': {
      const { fillValue = 'N/A' } = payload;
      updated = updated.map(row => {
        const newRow = { ...row };
        Object.keys(newRow).forEach(key => {
          if (newRow[key] === null || newRow[key] === undefined || newRow[key] === '') {
            newRow[key] = fillValue;
          }
        });
        return newRow;
      });
      break;
    }
    case 'TRIM_STRINGS': {
      updated = updated.map(row => {
        const newRow = { ...row };
        Object.keys(newRow).forEach(key => {
          if (typeof newRow[key] === 'string') {
            newRow[key] = newRow[key].trim();
          }
        });
        return newRow;
      });
      break;
    }
    case 'DELETE_ROW': {
      const { rowIndex } = payload;
      if (rowIndex !== undefined && rowIndex >= 0 && rowIndex < updated.length) {
        updated.splice(rowIndex, 1);
      }
      break;
    }
    default:
      break;
  }

  return updated;
};
