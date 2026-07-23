import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { parseCSV, parseExcel } from '../utils/dataParser';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../components/ui/select';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '../components/ui/table';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '../components/ui/alert-dialog';
import { TooltipProvider } from '../components/ui/tooltip';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { 
  UploadCloud, 
  Search, 
  Trash2, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  FileSpreadsheet,
  Layers,
  XCircle,
  RotateCcw,
  Grid,
  CheckCircle2,
  Calculator,
  Hash,
  LogOut
} from 'lucide-react';

/**
 * Text Highlight Helper Component for Search Results
 */
const renderHighlightedCell = (cellValue, query) => {
  if (cellValue === null || cellValue === undefined || String(cellValue).trim() === '') {
    return <span className="text-muted-foreground/40 italic text-xs md:text-sm">(Empty)</span>;
  }

  const str = String(cellValue);
  const rawQuery = query.trim();
  if (!rawQuery) return <span className="text-foreground text-xs md:text-sm">{str}</span>;

  // Split query into terms
  const terms = rawQuery.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return <span className="text-foreground text-xs md:text-sm">{str}</span>;

  // Escape special characters for regex
  const regexPattern = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${regexPattern})`, 'gi');
  const parts = str.split(regex);

  return (
    <span className="text-foreground text-xs md:text-sm">
      {parts.map((part, i) => {
        const isMatch = terms.some(t => t.toLowerCase() === part.toLowerCase());
        if (isMatch) {
          return (
            <mark 
              key={i} 
              className="bg-amber-300 text-amber-950 dark:bg-amber-500/40 dark:text-amber-200 font-extrabold px-1 py-0.5 rounded shadow-xs"
            >
              {part}
            </mark>
          );
        }
        return part;
      })}
    </span>
  );
};

export const UploadExplorer = () => {
  const { 
    rows, 
    setUploadedData, 
    recentFiles, 
    loadRecentFile, 
    unloadActiveDataset, 
    removeDataset, 
    applyCleanAction, 
    activeFile 
  } = useData();
  
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColumnFilter, setSelectedColumnFilter] = useState('ALL');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deletingRowIdx, setDeletingRowIdx] = useState(null);

  const hasData = rows && rows.length > 0;
  const fields = useMemo(() => (hasData ? Object.keys(rows[0]) : []), [rows, hasData]);

  // Excel-Style Statistics Calculator
  const excelStats = useMemo(() => {
    if (!hasData) return null;
    const totalRows = rows.length;
    const totalCols = fields.length;
    const totalCells = totalRows * totalCols;

    let nonNullCells = 0;
    let nullCells = 0;
    let numericColsCount = 0;
    let textColsCount = 0;
    let overallMax = -Infinity;
    let overallMin = Infinity;
    let sumNumeric = 0;
    let numericCount = 0;

    fields.forEach(field => {
      let isNumCol = true;
      let nonNullInCol = 0;

      rows.forEach(r => {
        const val = r[field];
        if (val === null || val === undefined || String(val).trim() === '') {
          nullCells++;
        } else {
          nonNullCells++;
          nonNullInCol++;
          const num = Number(val);
          if (isNaN(num)) {
            isNumCol = false;
          } else {
            numericCount++;
            sumNumeric += num;
            if (num > overallMax) overallMax = num;
            if (num < overallMin) overallMin = num;
          }
        }
      });

      if (isNumCol && nonNullInCol > 0) numericColsCount++;
      else textColsCount++;
    });

    const fillRate = totalCells > 0 ? ((nonNullCells / totalCells) * 100).toFixed(1) : 100;
    const avgNumeric = numericCount > 0 ? (sumNumeric / numericCount).toFixed(2) : 0;

    return {
      totalRows,
      totalCols,
      totalCells,
      nonNullCells,
      nullCells,
      fillRate,
      numericColsCount,
      textColsCount,
      overallMax: overallMax === -Infinity ? 'N/A' : overallMax.toLocaleString(),
      overallMin: overallMin === Infinity ? 'N/A' : overallMin.toLocaleString(),
      avgNumeric: Number(avgNumeric).toLocaleString()
    };
  }, [rows, fields, hasData]);

  // File Upload Processing
  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    const isCSV = file.name.endsWith('.csv');

    if (!isExcel && !isCSV) {
      toast.error('Please upload a valid .csv or .xlsx / .xls spreadsheet.');
      return;
    }

    setUploading(true);
    setUploadProgress(30);
    try {
      let parsed;
      if (isCSV) parsed = await parseCSV(file);
      else parsed = await parseExcel(file);

      setUploadProgress(80);
      const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      setUploadedData(file.name, sizeFormatted, parsed.data);
      setUploadProgress(100);
      setCurrentPage(1);
      
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      toast.success(`Successfully parsed ${file.name} (${parsed.data.length} records)`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to parse file: ' + err.message);
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 400);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Sorting
  const handleSort = (field) => {
    if (sortColumn === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(field);
      setSortDirection('asc');
    }
  };

  // Robust Search & Filter Logic
  const filteredRows = rows.filter(row => {
    const rawQuery = searchQuery.trim().toLowerCase();
    if (!rawQuery) return true;

    const tokens = rawQuery.split(/\s+/).filter(Boolean);

    if (selectedColumnFilter === 'ALL') {
      const rowValuesStr = Object.values(row)
        .map(val => (val !== null && val !== undefined ? String(val).toLowerCase() : ''))
        .join(' ');

      return tokens.every(token => rowValuesStr.includes(token));
    }

    const colVal = row[selectedColumnFilter];
    const colStr = colVal !== null && colVal !== undefined ? String(colVal).toLowerCase() : '';
    return tokens.every(token => colStr.includes(token));
  });

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortColumn) return 0;
    const valA = a[sortColumn];
    const valB = b[sortColumn];
    if (valA === valB) return 0;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;

    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortDirection === 'asc' ? valA - valB : valB - valA;
    }
    return sortDirection === 'asc' 
      ? String(valA).localeCompare(String(valB)) 
      : String(valB).localeCompare(String(valA));
  });

  // Dynamic Pagination
  const effectiveRowsPerPage = rowsPerPage === 0 ? sortedRows.length || 1 : rowsPerPage;
  const totalPages = Math.ceil(sortedRows.length / effectiveRowsPerPage) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  
  const startIndex = (validCurrentPage - 1) * effectiveRowsPerPage;
  const paginatedRows = sortedRows.slice(startIndex, startIndex + effectiveRowsPerPage);

  const confirmDeleteRow = () => {
    if (deletingRowIdx !== null) {
      applyCleanAction('DELETE_ROW', { rowIndex: deletingRowIdx });
      toast.success(`Row #${deletingRowIdx + 1} deleted`);
      setDeletingRowIdx(null);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSelectedColumnFilter('ALL');
    setCurrentPage(1);
  };

  // Generate Page Number Buttons
  const getPageNumbers = () => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, validCurrentPage - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);

    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <TooltipProvider>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Upload & Data Explorer</h2>
          <p className="font-lato text-muted-foreground text-sm md:text-base mt-1">Upload CSV or Excel spreadsheets for instant in-memory grid previewing, filtering, and row edits.</p>
        </div>

        {/* Upload Zone Card */}
        <Card 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed transition-all relative overflow-hidden cursor-pointer ${
            dragActive ? 'border-primary bg-primary/5 shadow-md' : 'border-border hover:border-primary/60'
          }`}
        >
          <input 
            type="file" 
            accept=".csv, .xlsx, .xls"
            onChange={(e) => handleFiles(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />

          <CardContent className="p-8 text-center flex flex-col items-center justify-center min-h-[220px]">
            {uploading ? (
              <div className="w-full max-w-sm space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <UploadCloud className="w-8 h-8 text-primary animate-bounce" />
                  <span className="font-geomini font-bold text-foreground text-base md:text-lg">Parsing Spreadsheet File...</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
                <p className="font-mono text-xs md:text-sm text-muted-foreground">{uploadProgress}% complete</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-xs">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-geomini text-lg md:text-xl font-bold text-foreground">Drag & Drop your file here</h3>
                  <p className="font-lato text-sm md:text-base text-muted-foreground mt-0.5">or click anywhere to browse from your computer</p>
                </div>
                <div className="flex gap-2 justify-center pt-1">
                  <Badge variant="outline" className="font-mono text-xs">.csv</Badge>
                  <Badge variant="outline" className="font-mono text-xs">.xlsx</Badge>
                  <Badge variant="outline" className="font-mono text-xs">.xls</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Excel-Style Dataset Statistics Widget */}
        {hasData && excelStats && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-geomini text-base md:text-lg font-semibold text-foreground flex items-center gap-2">
                <Grid className="w-4 h-4 text-primary" />
                Excel Dataset Statistics & Cell Metrics ({activeFile?.name || 'Active Dataset'})
              </h3>
              
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs md:text-sm">
                  COUNTA: {excelStats.nonNullCells.toLocaleString()} / {excelStats.totalCells.toLocaleString()} Cells
                </Badge>

                {/* Unload Current Dataset Action */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 gap-1.5 font-mono text-xs text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Unload Dataset
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-geomini">Unload Active Dataset?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will unload the current dataset from the active grid view. Your uploaded datasets remain accessible in the Session Uploaded Files history.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => {
                          unloadActiveDataset();
                          toast.info('Active dataset unloaded');
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Unload Dataset
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <Card className="shadow-sm border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
                  <span className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold text-muted-foreground">Grid Dimensions</span>
                  <Grid className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
                  <div className="font-mono text-lg md:text-2xl font-extrabold text-foreground">
                    {excelStats.totalRows.toLocaleString()} × {excelStats.totalCols.toLocaleString()}
                  </div>
                  <p className="font-mono text-[11px] md:text-sm text-muted-foreground mt-0.5 md:mt-1">
                    {excelStats.totalCells.toLocaleString()} Cells
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
                  <span className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold text-muted-foreground">Completeness</span>
                  <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-600 dark:text-emerald-400" />
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
                  <div className="font-mono text-lg md:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {excelStats.fillRate}%
                  </div>
                  <p className="font-mono text-[11px] md:text-sm text-muted-foreground mt-0.5 md:mt-1 truncate">
                    {excelStats.nullCells === 0 ? '0 Empty' : `${excelStats.nullCells.toLocaleString()} Blank`}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
                  <span className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold text-muted-foreground">Column Types</span>
                  <Hash className="w-3.5 h-3.5 md:w-4 md:h-4 text-purple-600 dark:text-purple-400" />
                </CardHeader>
                <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
                  <div className="font-mono text-base md:text-2xl font-extrabold text-purple-600 dark:text-purple-400 truncate">
                    {excelStats.numericColsCount} Num / {excelStats.textColsCount} Text
                  </div>
                  <p className="font-mono text-[11px] md:text-sm text-muted-foreground mt-0.5 md:mt-1">
                    {excelStats.totalCols} Total Fields
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-border bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <span className="font-mono text-xs uppercase tracking-wider font-semibold text-muted-foreground">Numeric Range</span>
                  <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-sm md:text-base font-bold text-foreground truncate">
                    Max: {excelStats.overallMax}
                  </div>
                  <p className="font-mono text-xs md:text-sm text-muted-foreground mt-1 truncate">
                    Min: {excelStats.overallMin} • Avg: {excelStats.avgNumeric}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* Session Upload History */}
        {recentFiles.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-geomini text-base font-semibold text-foreground flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-muted-foreground" />
                Session Uploaded Files ({recentFiles.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recentFiles.map(file => {
                const isActive = activeFile?.name === file.name;
                return (
                  <Card 
                    key={file.id} 
                    onClick={() => { loadRecentFile(file); setCurrentPage(1); }}
                    className={`p-3 transition-all cursor-pointer group relative ${
                      isActive 
                        ? 'border-primary bg-primary/5 shadow-sm ring-1 ring-primary/30' 
                        : 'border-border hover:shadow-md hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`p-2 rounded-lg shrink-0 ${isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-geomini text-xs md:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">{file.name}</h4>
                            {isActive && (
                              <Badge variant="default" className="text-[10px] px-1.5 py-0 font-semibold shrink-0">Active</Badge>
                            )}
                          </div>
                          <p className="font-mono text-[11px] md:text-xs text-muted-foreground mt-0.5">{file.size} • {file.rowsCount} rows</p>
                        </div>
                      </div>

                      {/* Remove Dataset Action Button */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                            title="Remove Dataset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-geomini">Remove Dataset "{file.name}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this dataset from your session history? This will clear its stored records from local memory.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={(e) => {
                                e.stopPropagation();
                                removeDataset(file.id);
                                toast.success(`Dataset "${file.name}" removed`);
                              }} 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Remove Dataset
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Spreadsheet Data Grid Section */}
        <section className="space-y-4 pt-2">
          {!hasData ? (
            <Card className="p-12 text-center border-dashed">
              <CardContent className="space-y-3 flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-1">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="font-geomini text-lg font-bold text-foreground">No Spreadsheet Data Loaded</h3>
                <p className="font-lato text-sm text-muted-foreground max-w-md">
                  Please upload a CSV or Excel file using the uploader above to view, search, filter, and modify spreadsheet records.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-sm overflow-hidden border-border bg-card">
              {/* Controls Bar */}
              <CardHeader className="p-4 border-b border-border bg-card">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CardTitle className="font-geomini text-lg md:text-xl font-bold">Spreadsheet Grid</CardTitle>
                    <Badge variant={filteredRows.length === rows.length ? "secondary" : "default"} className="font-mono text-xs md:text-sm">
                      {filteredRows.length} of {rows.length} rows ({fields.length} columns)
                    </Badge>
                    {searchQuery && (
                      <Button variant="ghost" size="sm" onClick={clearSearch} className="h-7 text-xs md:text-sm gap-1 text-muted-foreground hover:text-foreground">
                        <XCircle className="w-3.5 h-3.5" />
                        Clear Filter
                      </Button>
                    )}
                  </div>

                  {/* Search, Column Select, & Rows Per Page */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 md:w-64">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Search records (e.g. Student, Missed)..." 
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="pl-9 pr-8 h-9 text-xs md:text-sm"
                      />
                      {searchQuery && (
                        <button 
                          onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                          className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <Select value={selectedColumnFilter} onValueChange={(val) => { setSelectedColumnFilter(val); setCurrentPage(1); }}>
                      <SelectTrigger className="w-[150px] h-9 text-xs md:text-sm">
                        <SelectValue placeholder="All Columns" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Columns</SelectItem>
                        {fields.map(f => (
                          <SelectItem key={f} value={f}>{f}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Page Size Dropdown */}
                    <div className="flex items-center gap-1.5 font-mono text-xs md:text-sm text-muted-foreground">
                      <span>Rows:</span>
                      <Select value={String(rowsPerPage)} onValueChange={(val) => { setRowsPerPage(Number(val)); setCurrentPage(1); }}>
                        <SelectTrigger className="w-[85px] h-9 text-xs md:text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="25">25</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                          <SelectItem value="0">All ({filteredRows.length})</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {/* Scrollable Table Container */}
              <div className="overflow-x-auto max-h-[520px]">
                <Table className="w-full border-collapse text-left font-mono">
                  <TableHeader className="bg-muted/70 sticky top-0 z-20 shadow-xs backdrop-blur-md">
                    <TableRow className="border-b border-border hover:bg-transparent">
                      <TableHead className="w-12 text-center font-bold text-foreground py-3.5 px-3 border-r border-border/50 text-xs md:text-sm">#</TableHead>
                      {fields.map(field => {
                        const isSorted = sortColumn === field;
                        const isFilteredCol = selectedColumnFilter === field;

                        return (
                          <TableHead 
                            key={field}
                            onClick={() => handleSort(field)}
                            className={`font-bold py-3.5 px-4 cursor-pointer hover:bg-accent/60 transition-colors select-none border-r border-border/50 whitespace-nowrap min-w-[140px] text-xs md:text-sm ${
                              isFilteredCol ? 'bg-primary/10 text-primary' : 'text-foreground'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate">{field}</span>
                              {isSorted ? (
                                sortDirection === 'asc' ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-primary shrink-0" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 text-primary shrink-0" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 text-muted-foreground/50 shrink-0" />
                              )}
                            </div>
                          </TableHead>
                        );
                      })}
                      <TableHead className="w-16 text-center font-bold text-foreground py-3.5 px-3 text-xs md:text-sm">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {paginatedRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={fields.length + 2} className="h-44 text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <XCircle className="w-8 h-8 text-muted-foreground/60" />
                            <p className="font-geomini text-base font-bold text-foreground">No matching records found</p>
                            <p className="font-lato text-xs text-muted-foreground max-w-sm">
                              No rows matched "{searchQuery}" in {selectedColumnFilter === 'ALL' ? 'any column' : selectedColumnFilter}.
                            </p>
                            <Button variant="outline" size="sm" onClick={clearSearch} className="gap-2 mt-2">
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reset Search Filter
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRows.map((row, idx) => {
                        const globalRowIndex = startIndex + idx;
                        return (
                          <TableRow 
                            key={idx}
                            className="border-b border-border/60 hover:bg-muted/40 transition-colors"
                          >
                            <TableCell className="text-center text-muted-foreground py-3 px-3 border-r border-border/40 font-mono text-xs md:text-sm">
                              {globalRowIndex + 1}
                            </TableCell>

                            {fields.map(field => {
                              const cellValue = row[field];
                              return (
                                <TableCell 
                                  key={field} 
                                  className="py-3 px-4 border-r border-border/40 whitespace-nowrap max-w-[240px] truncate"
                                  title={cellValue !== null && cellValue !== undefined ? String(cellValue) : ''}
                                >
                                  {renderHighlightedCell(cellValue, searchQuery)}
                                </TableCell>
                              );
                            })}

                            <TableCell className="text-center py-3 px-3">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => setDeletingRowIdx(globalRowIndex)}
                                    className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="font-geomini">Confirm Row Deletion</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete row #{globalRowIndex + 1} from your active spreadsheet? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={confirmDeleteRow} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                      Delete Row
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Grid Pagination Footer Bar */}
              <div className="p-4 border-t border-border bg-card flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="font-lato text-xs md:text-sm text-muted-foreground">
                  Showing <strong className="text-foreground">{paginatedRows.length > 0 ? startIndex + 1 : 0}</strong> to <strong className="text-foreground">{Math.min(startIndex + effectiveRowsPerPage, filteredRows.length)}</strong> of <strong className="text-foreground">{filteredRows.length}</strong> records {filteredRows.length !== rows.length ? `(filtered from ${rows.length})` : ''} (Page {validCurrentPage} of {totalPages})
                </div>

                <div className="flex items-center gap-1.5 self-center">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => setCurrentPage(1)} 
                    disabled={validCurrentPage === 1}
                    className="h-8 w-8"
                    title="First Page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </Button>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
                    disabled={validCurrentPage === 1}
                    className="h-8 gap-1 font-mono text-xs md:text-sm"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-1 px-1">
                    {getPageNumbers().map(pageNum => (
                      <Button
                        key={pageNum}
                        variant={validCurrentPage === pageNum ? "default" : "outline"}
                        size="icon"
                        onClick={() => setCurrentPage(pageNum)}
                        className="h-8 w-8 font-mono text-xs md:text-sm"
                      >
                        {pageNum}
                      </Button>
                    ))}
                  </div>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
                    disabled={validCurrentPage === totalPages}
                    className="h-8 gap-1 font-mono text-xs md:text-sm"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>

                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => setCurrentPage(totalPages)} 
                    disabled={validCurrentPage === totalPages}
                    className="h-8 w-8"
                    title="Last Page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </section>
      </div>
    </TooltipProvider>
  );
};
