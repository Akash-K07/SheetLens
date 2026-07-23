import React from 'react';
import { useData } from '../context/DataContext';
import { Card, CardHeader, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '../components/ui/accordion';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Wand2, 
  Copy, 
  FileSearch, 
  Activity, 
  Sparkles, 
  History,
  Upload
} from 'lucide-react';

export const DataQuality = () => {
  const { rows, qualityStats, applyCleanAction, cleaningHistory, setActiveTab } = useData();

  const hasData = rows && rows.length > 0;

  if (!hasData) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Data Quality & Health Check</h2>
          <p className="font-lato text-muted-foreground text-sm mt-1">Automated analysis of missing fields, duplicate rows, data types, and anomaly detection.</p>
        </div>

        <Card className="p-12 text-center border-dashed max-w-2xl mx-auto">
          <CardContent className="space-y-4 flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="font-geomini text-xl font-bold text-foreground">No Dataset Uploaded Yet</h3>
            <p className="font-lato text-sm text-muted-foreground max-w-md">
              Please upload a CSV or Excel file to run automated health checks, inspect missing null values, detect duplicates, and run one-click cleaning tools.
            </p>
            <Button onClick={() => setActiveTab('explorer')} className="gap-2 font-medium">
              <Upload className="w-4 h-4" />
              Go to Data Uploader
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const triggerCleanDeduplicate = () => {
    applyCleanAction('REMOVE_DUPLICATES');
    toast.success(`Removed ${qualityStats.duplicatesCount} duplicate rows!`);
  };

  const triggerCleanNulls = () => {
    applyCleanAction('FILL_NULLS', { fillValue: 'N/A' });
    toast.success(`Filled ${qualityStats.missingCells} missing null values!`);
  };

  const triggerTrimStrings = () => {
    applyCleanAction('TRIM_STRINGS');
    toast.success('Trimmed string whitespace across text columns!');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Data Quality & Health Check</h2>
        <p className="font-lato text-muted-foreground text-sm mt-1">Automated analysis of missing fields, duplicate rows, data types, and anomaly detection.</p>
      </div>

      {/* Health Score Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {/* Overall Health Score Card */}
        <Card className="col-span-1 sm:col-span-2 shadow-sm border-border">
          <CardHeader className="pb-2 p-4 md:p-6">
            <CardDescription className="font-mono text-xs uppercase tracking-wider font-semibold">Overall Health Rating</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between p-4 md:p-6 pt-0 md:pt-0">
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="font-geomini text-4xl md:text-5xl font-extrabold text-primary">
                  {qualityStats.qualityScore}
                </span>
                <span className="font-mono text-sm text-muted-foreground">/ 100</span>
              </div>
              <Progress value={qualityStats.qualityScore} className="h-2 w-36 sm:w-48" />
              <p className="font-lato text-xs text-muted-foreground max-w-xs pt-1">
                {qualityStats.qualityScore >= 80 
                  ? 'Dataset is in prime condition for analytics and model training.' 
                  : 'Contains missing fields or duplicates requiring automated cleaning.'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-primary/10 text-primary shrink-0 hidden sm:block">
              <Activity className="w-10 h-10" />
            </div>
          </CardContent>
        </Card>

        {/* Fill Rate Metric */}
        <Card className="shadow-sm border-border flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 md:p-6">
            <CardDescription className="font-mono text-xs uppercase tracking-wider font-semibold">Fill Rate</CardDescription>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-2xl md:text-3xl font-bold text-foreground">{qualityStats.fillRate}%</div>
            <p className="font-mono text-xs text-muted-foreground mt-1">{qualityStats.missingCells} missing values</p>
            <Progress value={qualityStats.fillRate} className="h-1.5 mt-3" />
          </CardContent>
        </Card>

        {/* Duplicates Metric */}
        <Card className="shadow-sm border-border flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 md:p-6">
            <CardDescription className="font-mono text-xs uppercase tracking-wider font-semibold">Duplicates</CardDescription>
            <Copy className="w-4 h-4 text-indigo-600" />
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-2xl md:text-3xl font-bold text-foreground">{qualityStats.duplicatesCount}</div>
            <p className="font-mono text-xs text-muted-foreground mt-1">Identical row records found</p>
          </CardContent>
        </Card>
      </div>

      {/* One-Click Automated Cleaning Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-primary" />
          <h3 className="font-geomini text-xl font-bold text-foreground">One-Click Automated Data Cleaning</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          <Card className="p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Copy className="w-4 h-4 text-indigo-600" />
                <h4 className="font-geomini font-bold text-foreground text-sm">Remove Duplicates</h4>
              </div>
              <p className="font-lato text-xs text-muted-foreground">Scans and removes all duplicate rows across all fields.</p>
            </div>
            <Button onClick={triggerCleanDeduplicate} size="sm" className="w-full font-medium">
              Deduplicate ({qualityStats.duplicatesCount} found)
            </Button>
          </Card>

          <Card className="p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileSearch className="w-4 h-4 text-primary" />
                <h4 className="font-geomini font-bold text-foreground text-sm">Fill Missing Nulls</h4>
              </div>
              <p className="font-lato text-xs text-muted-foreground">Fills missing or empty cells with a clean 'N/A' placeholder.</p>
            </div>
            <Button onClick={triggerCleanNulls} size="sm" className="w-full font-medium">
              Fill Nulls ({qualityStats.missingCells} missing)
            </Button>
          </Card>

          <Card className="p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h4 className="font-geomini font-bold text-foreground text-sm">Trim Text Whitespace</h4>
              </div>
              <p className="font-lato text-xs text-muted-foreground">Strips extraneous leading & trailing spaces from string fields.</p>
            </div>
            <Button onClick={triggerTrimStrings} size="sm" className="w-full font-medium">
              Trim Whitespace
            </Button>
          </Card>
        </div>
      </section>

      {/* Column Health Accordion & Details */}
      <section className="space-y-4 pt-2">
        <h3 className="font-geomini text-xl font-bold text-foreground">Column-by-Column Health Details</h3>

        <Card className="overflow-hidden border-border">
          <CardContent className="p-0">
            <Accordion type="single" collapsible defaultValue={qualityStats.columns[0]?.name}>
              {qualityStats.columns.map(col => (
                <AccordionItem key={col.name} value={col.name} className="px-6 border-b border-border last:border-0">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-4 text-left w-full">
                      <span className="font-geomini font-bold text-foreground text-sm">{col.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">
                        {col.type}
                      </Badge>
                      {col.nullCount > 0 ? (
                        <Badge variant="destructive" className="font-mono text-[10px]">
                          {col.nullCount} missing
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="font-mono text-[10px] text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300">
                          100% complete
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 space-y-3 font-lato text-sm text-muted-foreground">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-3 rounded-lg bg-muted/40 font-mono text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[11px]">Null Count:</span>
                        <span className="font-bold text-foreground">{col.nullCount} ({col.nullPercentage}%)</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[11px]">Unique Values:</span>
                        <span className="font-bold text-foreground">{col.uniqueValuesCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[11px]">IQR Outliers:</span>
                        <span className="font-bold text-foreground">{col.outliersCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[11px]">Sample Data:</span>
                        <span className="truncate block text-foreground">{col.sampleValues.join(', ')}</span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>

      {/* Cleaning History Audit Log */}
      {cleaningHistory.length > 0 && (
        <section className="space-y-3 pt-2">
          <h3 className="font-geomini text-base font-bold text-foreground flex items-center gap-2">
            <History className="w-4 h-4 text-muted-foreground" />
            Cleaning Audit History Log
          </h3>
          <Card className="p-4 bg-muted/30 border-border">
            <div className="space-y-2 font-mono text-xs">
              {cleaningHistory.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <span className="text-primary font-bold">{item.action}</span>
                  <span className="text-muted-foreground">{item.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}
    </div>
  );
};
