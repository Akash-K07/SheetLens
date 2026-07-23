import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { exportToCSV, exportToExcel, exportToJSON, exportToSQL } from '../utils/exporter';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from './ui/dropdown-menu';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from './ui/sheet';
import { Switch } from './ui/switch';
import { toast } from 'sonner';
import { DocumentationModal } from './DocumentationModal';
import { 
  Download, 
  FileSpreadsheet, 
  FileCode, 
  Database, 
  Info, 
  Menu, 
  Layers, 
  Moon, 
  Sun,
  LayoutDashboard,
  ShieldCheck,
  BarChart3,
  Binary,
  FileText
} from 'lucide-react';

export const Header = () => {
  const { activeTab, setActiveTab, activeFile, rows, qualityStats } = useData();
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hasData = rows && rows.length > 0;

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
    toast.info(darkMode ? 'Light mode activated' : 'Dark mode activated');
  };

  const navItems = [
    { id: 'home', label: 'Home Overview', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'explorer', label: 'Data Explorer', shortLabel: 'Explorer', icon: FileSpreadsheet },
    { id: 'quality', label: 'Data Quality', shortLabel: 'Quality', icon: ShieldCheck },
    { id: 'analysis', label: 'Analysis Dashboard', shortLabel: 'Analysis', icon: BarChart3 },
    { id: 'formulas', label: 'Formulas & Math', shortLabel: 'Formulas', icon: Binary }
  ];

  const handleExport = (format) => {
    const baseName = (activeFile?.name || 'dataset').replace(/\.[^/.]+$/, "");
    if (format === 'excel') {
      exportToExcel(rows, `${baseName}_cleaned.xlsx`);
      toast.success("Excel (.xlsx) workbook downloaded!");
    } else if (format === 'csv') {
      exportToCSV(rows, `${baseName}_cleaned.csv`);
      toast.success("CSV file downloaded!");
    } else if (format === 'json') {
      exportToJSON(rows, `${baseName}_cleaned.json`);
      toast.success("JSON file downloaded!");
    } else if (format === 'sql') {
      exportToSQL(rows, baseName, `${baseName}_cleaned.sql`, activeFile?.name || '');
      toast.success("SQL script downloaded!");
    }
  };

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex items-center justify-between pb-6 mb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-3">
            <Badge variant={hasData ? "default" : "outline"} className="font-mono text-[11px]">
              {hasData ? "Active File" : "No Active File"}
            </Badge>
            <h2 className="font-geomini font-extrabold text-xl text-foreground tracking-tight">
              {activeFile ? activeFile.name : 'No Spreadsheet Loaded'}
            </h2>
          </div>
          <p className="font-lato text-sm text-muted-foreground mt-1">
            {hasData ? (
              <>{rows.length} rows • {qualityStats.totalColumns} columns • Health Rating: <span className="font-bold text-primary">{qualityStats.qualityScore}%</span></>
            ) : (
              'Upload a CSV or Excel file to begin data analysis'
            )}
          </p>
        </div>

        {/* Action Controls & Export */}
        <div className="flex items-center gap-3">
          {/* Dark Mode Switch */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs">
            <Sun className="w-4 h-4 text-amber-500" />
            <Switch checked={darkMode} onCheckedChange={toggleDarkMode} />
            <Moon className="w-4 h-4 text-slate-400" />
          </div>

          {/* File Metadata Dialog */}
          {activeFile && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <Info className="w-3.5 h-3.5" />
                  File Info
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="font-geomini">File Summary Details</DialogTitle>
                  <DialogDescription>Overview of the current active dataset in memory.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex justify-between py-1 border-b border-border">
                    <span className="text-muted-foreground font-medium">File Name:</span>
                    <span className="font-mono font-bold text-foreground">{activeFile.name}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border">
                    <span className="text-muted-foreground font-medium">File Size:</span>
                    <span className="font-mono text-foreground">{activeFile.size}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border">
                    <span className="text-muted-foreground font-medium">Total Rows:</span>
                    <span className="font-mono text-foreground">{rows.length}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border">
                    <span className="text-muted-foreground font-medium">Total Columns:</span>
                    <span className="font-mono text-foreground">{qualityStats.totalColumns}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground font-medium">Health Rating:</span>
                    <span className="font-mono font-bold text-primary">{qualityStats.qualityScore}%</span>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Export Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={!hasData} className="gap-2 shadow-sm font-medium">
                <Download className="w-4 h-4" />
                Export Clean Data
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Choose Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport('excel')} className="gap-2 cursor-pointer font-bold text-emerald-700 dark:text-emerald-400">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Export as Excel (.xlsx)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')} className="gap-2 cursor-pointer">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Export as CSV (.csv)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('json')} className="gap-2 cursor-pointer">
                <FileCode className="w-4 h-4 text-blue-600" />
                <span>Export as JSON (.json)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('sql')} className="gap-2 cursor-pointer">
                <Database className="w-4 h-4 text-indigo-600" />
                <span>Export as SQL (.sql)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-3.5 h-14 fixed top-0 left-0 w-full z-50 bg-background/95 backdrop-blur-xl border-b border-border shadow-xs">
        <div className="flex items-center gap-2 cursor-pointer min-w-0 pr-2" onClick={() => setActiveTab('home')}>
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-geomini font-bold text-foreground text-sm truncate">SheetLens</span>
              {hasData && (
                <Badge variant="secondary" className="text-[9px] px-1 py-0 font-semibold shrink-0 truncate max-w-[90px]">
                  {activeFile?.name || 'Active'}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Mobile Export Menu */}
          {hasData && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 px-2 gap-1 text-xs">
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Export</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>Export Clean File</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleExport('excel')} className="gap-2 text-xs cursor-pointer">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Excel (.xlsx)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv')} className="gap-2 text-xs cursor-pointer">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>CSV (.csv)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('json')} className="gap-2 text-xs cursor-pointer">
                  <FileCode className="w-3.5 h-3.5 text-blue-600" />
                  <span>JSON (.json)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('sql')} className="gap-2 text-xs cursor-pointer">
                  <Database className="w-3.5 h-3.5 text-indigo-600" />
                  <span>SQL (.sql)</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Mobile Navigation Sheet Drawer */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Menu className="w-5 h-5 text-foreground" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader className="text-left mb-4">
                <SheetTitle className="font-geomini">SheetLens Workspace</SheetTitle>
              </SheetHeader>

              {/* Dark Mode Toggle in Mobile Drawer */}
              <div className="flex items-center justify-between p-3 mb-4 rounded-xl bg-muted/60 border border-border">
                <span className="text-xs font-semibold text-foreground flex items-center gap-2">
                  {darkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  {darkMode ? 'Dark Theme' : 'Light Theme'}
                </span>
                <Switch checked={darkMode} onCheckedChange={toggleDarkMode} />
              </div>

              <div className="space-y-1.5 pt-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? "default" : "ghost"}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full justify-start gap-3 text-sm font-medium ${isActive ? 'font-bold' : ''}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Button>
                  );
                })}

                <div className="pt-4 border-t border-border mt-3">
                  <DocumentationModal>
                    <Button
                      variant="outline"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full justify-start gap-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Documentation & Guide</span>
                    </Button>
                  </DocumentationModal>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (1-Tap Switching) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border shadow-lg py-1 px-1 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all min-w-[56px] ${
                isActive 
                  ? 'text-primary font-bold bg-primary/10' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="text-[10px] font-mono leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
