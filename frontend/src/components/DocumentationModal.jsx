import React from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Badge } from './ui/badge';
import { 
  FileSpreadsheet, 
  ShieldCheck, 
  BarChart3, 
  Binary, 
  Download, 
  Lock, 
  FileText,
  Sparkles
} from 'lucide-react';

export const DocumentationModal = ({ children }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors text-left font-lato text-xs text-muted-foreground">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <span>Documentation</span>
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[620px] max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className="text-left pb-3 border-b border-border">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="default" className="gap-1 font-mono text-[10px]">
              <Sparkles className="w-3 h-3" />
              SheetLens User Guide
            </Badge>
          </div>
          <DialogTitle className="font-geomini text-xl font-extrabold text-foreground">
            How to Use SheetLens
          </DialogTitle>
          <DialogDescription className="font-lato text-xs text-muted-foreground">
            Follow these 5 simple steps to analyze, clean, visualize, and export your CSV or Excel spreadsheets.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-3 text-sm font-lato">
          {/* Step 1 */}
          <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50 border border-border/80">
            <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 font-mono font-bold text-xs">
              1
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold font-geomini text-foreground text-sm">
                <FileSpreadsheet className="w-4 h-4 text-primary" />
                Upload Spreadsheet
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Go to <strong>Data Explorer</strong> and drag & drop your <strong>.csv</strong> or <strong>.xlsx</strong> file. Preview, search, and edit records instantly in the grid.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50 border border-border/80">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-mono font-bold text-xs">
              2
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold font-geomini text-foreground text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Inspect & Clean Quality
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Open <strong>Data Quality</strong> to view your Health Score (0-100%). Use 1-click tools to remove duplicate rows, fill missing blank cells, or trim whitespace.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50 border border-border/80">
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 font-mono font-bold text-xs">
              3
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold font-geomini text-foreground text-sm">
                <BarChart3 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Build Charts & Analytics
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Visit <strong>Analysis Dashboard</strong> to group X/Y columns, calculate aggregations (SUM, AVG, COUNT, MAX, MIN), and render Bar, Line, Pie, or Area charts.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50 border border-border/80">
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-mono font-bold text-xs">
              4
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold font-geomini text-foreground text-sm">
                <Binary className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Formulas & Math
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Click <strong>Formulas & Math</strong> to add calculated columns (e.g. UPPERCASE strings, multiplying tax rates) or delete unwanted dataset fields.
              </p>
            </div>
          </div>

          {/* Step 5 */}
          <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50 border border-border/80">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 font-mono font-bold text-xs">
              5
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-bold font-geomini text-foreground text-sm">
                <Download className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Export Clean Data
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Click <strong>Export Clean Data</strong> in the top header to download processed files as <strong>Excel (.xlsx)</strong>, <strong>CSV (.csv)</strong>, <strong>JSON</strong>, or <strong>SQL</strong>.
              </p>
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-primary shrink-0" />
            <div className="text-xs text-muted-foreground">
              <strong className="text-foreground font-semibold">Total In-Browser Privacy:</strong> All calculations run 100% locally in your web browser memory. No data is ever sent to external servers.
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
