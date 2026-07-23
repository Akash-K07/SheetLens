import React from 'react';
import { useData } from '../context/DataContext';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  Upload, 
  Zap, 
  CheckCircle2, 
  Table, 
  BarChart2, 
  ShieldCheck, 
  ArrowRight
} from 'lucide-react';

export const Home = () => {
  const { setActiveTab } = useData();

  return (
    <div className="space-y-12">
      {/* Hero Section - Centered Layout */}
      <Card className="relative overflow-hidden hero-gradient border-border shadow-sm">
        <CardContent className="p-8 md:p-14">
          <div className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto py-4">
            <Badge variant="secondary" className="w-max gap-1.5 px-3 py-1 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 text-primary" />
           
            </Badge>

            {/* Single Sentence Bubbly Animated Title (Centered) */}
            <h1 className="bubbly-sentence font-geomini text-3xl md:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
              Analyze CSV & Excel Files <span className="text-primary">Instantly</span>
            </h1>

            {/* Centered Description Paragraph */}
            <p className="font-lato text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              The most intuitive, client-side spreadsheet analytics engine. Inspect data quality, clean missing values, build calculated formulas, and render interactive charts—all inside your browser with total data privacy.
            </p>

            {/* Centered Quick Action Button */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button 
                onClick={() => setActiveTab('explorer')}
                size="lg"
                className="gap-2.5 font-semibold text-base shadow-md h-12 px-8 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Upload className="w-5 h-5" />
                Upload CSV / Excel File
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground pt-2 font-lato">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary" /> 100% In-Browser Execution
              </span>
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Zero Server Data Leaks
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card 
          onClick={() => setActiveTab('explorer')}
          className="p-6 cursor-pointer hover:shadow-md hover:border-primary/50 transition-all group border-border bg-card"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Table className="w-6 h-6" />
          </div>
          <h3 className="font-geomini text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
            Data Explorer & Search
          </h3>
          <p className="font-lato text-sm text-muted-foreground leading-relaxed">
            Multi-word search filtering, search query term highlighting, page size selector, and Excel dataset statistics KPI metrics.
          </p>
        </Card>

        <Card 
          onClick={() => setActiveTab('quality')}
          className="p-6 cursor-pointer hover:shadow-md hover:border-primary/50 transition-all group border-border bg-card"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-geomini text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
            Automated Data Quality
          </h3>
          <p className="font-lato text-sm text-muted-foreground leading-relaxed">
            Calculates 0-100% Health Ratings, identifies nulls & duplicates, and cleans data with 1-click automated rules.
          </p>
        </Card>

        <Card 
          onClick={() => setActiveTab('analysis')}
          className="p-6 cursor-pointer hover:shadow-md hover:border-primary/50 transition-all group border-border bg-card"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <BarChart2 className="w-6 h-6" />
          </div>
          <h3 className="font-geomini text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
            Interactive BI Analytics
          </h3>
          <p className="font-lato text-sm text-muted-foreground leading-relaxed">
            Configure X/Y axis grouping, 12 aggregation methods (including None), and auto-recommended charts with executive takeaways.
          </p>
        </Card>
      </div>
    </div>
  );
};
