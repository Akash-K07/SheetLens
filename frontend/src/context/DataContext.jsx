import React, { createContext, useContext, useState, useEffect } from 'react';
import { analyzeDataQuality, cleanData } from '../utils/dataParser';

const DataContext = createContext(null);

const STORAGE_KEYS = {
  ACTIVE_FILE: 'sheetlens_active_file',
  ROWS: 'sheetlens_rows',
  RECENT_FILES: 'sheetlens_recent_files',
  CLEANING_HISTORY: 'sheetlens_cleaning_history'
};

export const DataProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState('home');

  // Load Initial State from LocalStorage
  const [activeFile, setActiveFile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_FILE);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Failed to load active file from localStorage:', e);
      return null;
    }
  });

  const [rows, setRows] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROWS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load rows from localStorage:', e);
      return [];
    }
  });

  const [recentFiles, setRecentFiles] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECENT_FILES);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load recent files from localStorage:', e);
      return [];
    }
  });

  const [cleaningHistory, setCleaningHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLEANING_HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load cleaning history from localStorage:', e);
      return [];
    }
  });

  const [qualityStats, setQualityStats] = useState(() => analyzeDataQuality(rows));

  // Recalculate quality stats & persist rows whenever rows change
  useEffect(() => {
    setQualityStats(analyzeDataQuality(rows));
    try {
      if (rows && rows.length > 0) {
        localStorage.setItem(STORAGE_KEYS.ROWS, JSON.stringify(rows));
      } else {
        localStorage.removeItem(STORAGE_KEYS.ROWS);
      }
    } catch (e) {
      console.warn('LocalStorage quota exceeded or restricted while saving rows:', e);
    }
  }, [rows]);

  // Persist Active File
  useEffect(() => {
    try {
      if (activeFile) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_FILE, JSON.stringify(activeFile));
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_FILE);
      }
    } catch (e) {
      console.warn('Failed to save activeFile to localStorage:', e);
    }
  }, [activeFile]);

  // Persist Recent Files
  useEffect(() => {
    try {
      if (recentFiles && recentFiles.length > 0) {
        localStorage.setItem(STORAGE_KEYS.RECENT_FILES, JSON.stringify(recentFiles));
      } else {
        localStorage.removeItem(STORAGE_KEYS.RECENT_FILES);
      }
    } catch (e) {
      console.warn('Failed to save recentFiles to localStorage:', e);
    }
  }, [recentFiles]);

  // Persist Cleaning History
  useEffect(() => {
    try {
      if (cleaningHistory && cleaningHistory.length > 0) {
        localStorage.setItem(STORAGE_KEYS.CLEANING_HISTORY, JSON.stringify(cleaningHistory));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CLEANING_HISTORY);
      }
    } catch (e) {
      console.warn('Failed to save cleaningHistory to localStorage:', e);
    }
  }, [cleaningHistory]);

  // Set custom uploaded data
  const setUploadedData = (fileName, fileSize, parsedRows) => {
    const fileObj = {
      name: fileName,
      size: fileSize,
      uploadTime: 'Just now'
    };
    setActiveFile(fileObj);
    setRows(parsedRows);

    // Add to recent files (keep max 5 recent files for performance)
    const newFile = {
      id: Date.now().toString(),
      name: fileName,
      size: fileSize,
      time: 'Just now',
      rowsCount: parsedRows.length,
      type: fileName.endsWith('.xlsx') || fileName.endsWith('.xls') ? 'xlsx' : 'csv',
      rows: parsedRows
    };
    
    setRecentFiles(prev => [newFile, ...prev.filter(f => f.name !== fileName)].slice(0, 5));
    setActiveTab('explorer');
  };

  // Load a file from recent history
  const loadRecentFile = (fileItem) => {
    if (fileItem && fileItem.rows) {
      setActiveFile({
        name: fileItem.name,
        size: fileItem.size,
        uploadTime: fileItem.time
      });
      setRows(fileItem.rows);
      setActiveTab('explorer');
    }
  };

  // Unload active dataset without clearing history
  const unloadActiveDataset = () => {
    setActiveFile(null);
    setRows([]);
  };

  // Remove a specific dataset from history and workspace
  const removeDataset = (fileId) => {
    const targetFile = recentFiles.find(f => f.id === fileId || f.name === fileId);
    const updatedRecent = recentFiles.filter(f => f.id !== fileId && f.name !== fileId);
    setRecentFiles(updatedRecent);

    // If currently active dataset is removed
    if (activeFile && targetFile && activeFile.name === targetFile.name) {
      if (updatedRecent.length > 0) {
        // Switch to next available dataset
        loadRecentFile(updatedRecent[0]);
      } else {
        // Clear active dataset
        unloadActiveDataset();
      }
    }
  };

  // Clear all saved data & reset workspace
  const clearAllData = () => {
    setActiveFile(null);
    setRows([]);
    setRecentFiles([]);
    setCleaningHistory([]);
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    setActiveTab('home');
  };

  // Perform data cleaning action
  const applyCleanAction = (actionType, payload = {}) => {
    const updatedRows = cleanData(rows, actionType, payload);
    setRows(updatedRows);
    setCleaningHistory(prev => [
      { id: Date.now(), action: actionType, time: new Date().toLocaleTimeString(), payload },
      ...prev
    ]);
  };

  // Add formula/calculated column
  const addCalculatedColumn = (columnName, formulaType, sourceColumn, operand = '') => {
    if (!columnName || !sourceColumn || rows.length === 0) return;

    const updatedRows = rows.map(row => {
      const val = row[sourceColumn];
      let newVal = val;
      if (formulaType === 'UPPER') newVal = String(val || '').toUpperCase();
      else if (formulaType === 'LOWER') newVal = String(val || '').toLowerCase();
      else if (formulaType === 'TRIM') newVal = String(val || '').trim();
      else if (formulaType === 'MULTIPLY') newVal = Number(val || 0) * (Number(operand) || 1);
      else if (formulaType === 'ADD') newVal = Number(val || 0) + (Number(operand) || 0);
      else if (formulaType === 'PREFIX') newVal = `${operand}${val || ''}`;

      return {
        ...row,
        [columnName]: newVal
      };
    });

    setRows(updatedRows);
    setCleaningHistory(prev => [
      { id: Date.now(), action: `ADDED_COLUMN: ${columnName}`, time: new Date().toLocaleTimeString() },
      ...prev
    ]);
  };

  // Delete an entire column
  const deleteColumn = (columnName) => {
    if (!columnName || rows.length === 0) return;
    const updatedRows = rows.map(row => {
      const newRow = { ...row };
      delete newRow[columnName];
      return newRow;
    });

    setRows(updatedRows);
    setCleaningHistory(prev => [
      { id: Date.now(), action: `DELETED_COLUMN: ${columnName}`, time: new Date().toLocaleTimeString() },
      ...prev
    ]);
  };

  return (
    <DataContext.Provider value={{
      activeTab,
      setActiveTab,
      activeFile,
      rows,
      setRows,
      qualityStats,
      recentFiles,
      cleaningHistory,
      setUploadedData,
      loadRecentFile,
      unloadActiveDataset,
      removeDataset,
      clearAllData,
      applyCleanAction,
      addCalculatedColumn,
      deleteColumn
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
