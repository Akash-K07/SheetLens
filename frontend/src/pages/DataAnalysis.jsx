import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../components/ui/select';
import { 
  BarChart as BarChartIcon, 
  TrendingUp, 
  Activity, 
  Upload, 
  Calculator, 
  Layers,
  Sparkles,
  BarChart3,
  AlertCircle,
  Lightbulb,
  ArrowUpRight
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart as RechartsPieChart, Pie, Cell, Legend, Label, LabelList 
} from 'recharts';

/**
 * Column Data Type Classifier
 */
const classifyColumn = (rows, field) => {
  if (!rows || rows.length === 0) return 'TEXT';
  const sampleSize = Math.min(rows.length, 50);
  let numCount = 0;
  let dateCount = 0;
  let nonNullCount = 0;
  const uniqueVals = new Set();

  for (let i = 0; i < sampleSize; i++) {
    const val = rows[i][field];
    if (val !== null && val !== undefined && String(val).trim() !== '') {
      nonNullCount++;
      const strVal = String(val).trim();
      uniqueVals.add(strVal);

      // Check number
      if (typeof val === 'number' || (!isNaN(Number(strVal)) && !strVal.includes('-') && !strVal.includes('/'))) {
        numCount++;
      }
      // Check date
      else if (val instanceof Date || (!isNaN(Date.parse(strVal)) && strVal.length >= 6 && (strVal.includes('-') || strVal.includes('/') || strVal.includes(':')))) {
        dateCount++;
      }
    }
  }

  if (nonNullCount === 0) return 'TEXT';
  if (numCount / nonNullCount > 0.7) return 'NUMERIC';
  if (dateCount / nonNullCount > 0.7) return 'DATE';
  if (uniqueVals.size <= 35) return 'CATEGORICAL';
  return 'TEXT';
};

/**
 * Aggregation Functions Engine (Including NONE option)
 */
const AGGREGATION_OPTIONS = [
  { id: 'NONE', label: 'None (Raw Unaggregated Data)' },
  { id: 'SUM', label: 'Sum (Total)' },
  { id: 'AVERAGE', label: 'Average (Mean)' },
  { id: 'COUNT', label: 'Count (Record Frequency)' },
  { id: 'DISTINCT_COUNT', label: 'Distinct Count (Unique Values)' },
  { id: 'MIN', label: 'Minimum (Min Value)' },
  { id: 'MAX', label: 'Maximum (Max Value)' },
  { id: 'MEDIAN', label: 'Median (50th Percentile)' },
  { id: 'STD_DEV', label: 'Standard Deviation' },
  { id: 'VARIANCE', label: 'Variance' },
  { id: 'FIRST', label: 'First (First Record)' },
  { id: 'LAST', label: 'Last (Last Record)' },
  { id: 'PERCENTAGE', label: 'Percentage of Total (%)' }
];

const computeAggregationValue = (numArr, mode, totalOverallSum) => {
  if (!numArr || numArr.length === 0) return 0;
  const count = numArr.length;
  const sum = numArr.reduce((a, b) => a + b, 0);

  switch (mode) {
    case 'NONE':
      return Number(numArr[0].toFixed(2));
    case 'SUM':
      return Number(sum.toFixed(2));
    case 'AVERAGE':
      return Number((sum / count).toFixed(2));
    case 'COUNT':
      return count;
    case 'DISTINCT_COUNT':
      return new Set(numArr).size;
    case 'MIN':
      return Number(Math.min(...numArr).toFixed(2));
    case 'MAX':
      return Number(Math.max(...numArr).toFixed(2));
    case 'MEDIAN': {
      const sorted = [...numArr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const med = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      return Number(med.toFixed(2));
    }
    case 'STD_DEV': {
      const mean = sum / count;
      const variance = numArr.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / count;
      return Number(Math.sqrt(variance).toFixed(2));
    }
    case 'VARIANCE': {
      const mean = sum / count;
      const variance = numArr.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / count;
      return Number(variance.toFixed(2));
    }
    case 'FIRST':
      return Number(numArr[0].toFixed(2));
    case 'LAST':
      return Number(numArr[numArr.length - 1].toFixed(2));
    case 'PERCENTAGE': {
      if (totalOverallSum === 0) return 0;
      return Number(((sum / totalOverallSum) * 100).toFixed(2));
    }
    default:
      return Number(sum.toFixed(2));
  }
};

export const DataAnalysis = () => {
  const { rows, setActiveTab } = useData();

  const fields = useMemo(() => Object.keys(rows?.[0] || {}), [rows]);

  // Classified Columns Map
  const columnTypes = useMemo(() => {
    if (!rows || rows.length === 0) return {};
    const map = {};
    fields.forEach(f => {
      map[f] = classifyColumn(rows, f);
    });
    return map;
  }, [rows, fields]);

  // Preferred Defaults
  const defaultX = useMemo(() => {
    if (!fields || fields.length === 0) return '';
    const dates = fields.filter(f => columnTypes[f] === 'DATE');
    if (dates.length > 0) return dates[0];
    const cats = fields.filter(f => columnTypes[f] === 'CATEGORICAL');
    if (cats.length > 0) return cats[0];
    return fields[0];
  }, [fields, columnTypes]);

  const defaultY = useMemo(() => {
    if (!fields || fields.length === 0) return '';
    const nums = fields.filter(f => columnTypes[f] === 'NUMERIC');
    if (nums.length > 0) return nums[0];
    return fields[1] || fields[0];
  }, [fields, columnTypes]);

  const [selectedXAxis, setSelectedXAxis] = useState(defaultX);
  const [selectedYAxis, setSelectedYAxis] = useState(defaultY);
  const [aggregationMode, setAggregationMode] = useState('SUM');
  const [chartType, setChartType] = useState('bar');

  const xType = columnTypes[selectedXAxis] || 'CATEGORICAL';
  const yType = columnTypes[selectedYAxis] || 'NUMERIC';

  // Smart Recommendation System
  const recommendedChart = useMemo(() => {
    if (xType === 'TEXT' && yType === 'TEXT') return 'none';
    if (xType === 'DATE') return 'line';
    if (aggregationMode === 'PERCENTAGE') return 'pie';
    if (xType === 'CATEGORICAL' && yType === 'NUMERIC') return 'bar';
    return 'bar';
  }, [xType, yType, aggregationMode]);

  // Labels
  const aggLabelObj = AGGREGATION_OPTIONS.find(a => a.id === aggregationMode);
  const aggTitle = aggLabelObj ? aggLabelObj.label : aggregationMode;
  const yLabelText = aggregationMode === 'NONE' ? `Raw ${selectedYAxis}` : `${aggTitle} of ${selectedYAxis}`;
  const xLabelText = selectedXAxis;

  // Process & Aggregate Chart Data
  const { chartData } = useMemo(() => {
    if (!rows || rows.length === 0 || !selectedXAxis || !selectedYAxis) {
      return { chartData: [], totalCategories: 0, overallSum: 0 };
    }

    if (aggregationMode === 'NONE') {
      // Plot raw unaggregated rows (first 25 rows)
      const rawList = rows.slice(0, 25).map((row, idx) => {
        let rawKey = row[selectedXAxis];
        if (rawKey === null || rawKey === undefined || String(rawKey).trim() === '') {
          rawKey = `Row #${idx + 1}`;
        } else {
          rawKey = String(rawKey).trim();
        }

        const key = rawKey.length > 30 ? rawKey.substring(0, 27) + '...' : rawKey;
        let numVal = Number(row[selectedYAxis]);
        if (isNaN(numVal)) numVal = 0;

        return {
          fullName: `${key} (Row #${idx + 1})`,
          name: key.length > 15 ? key.substring(0, 14) + '…' : key,
          value: Number(numVal.toFixed(2)),
          recordCount: 1
        };
      });

      return {
        chartData: rawList,
        totalCategories: rows.length,
        overallSum: rawList.reduce((acc, c) => acc + c.value, 0)
      };
    }

    const groupNumValues = new Map();
    let grandTotal = 0;
    rows.forEach(r => {
      const num = Number(r[selectedYAxis]);
      if (!isNaN(num)) grandTotal += num;
    });

    rows.forEach(row => {
      let rawKey = row[selectedXAxis];
      if (rawKey === null || rawKey === undefined || String(rawKey).trim() === '') {
        rawKey = '(Empty)';
      } else {
        rawKey = String(rawKey).trim();
      }

      const key = rawKey.length > 30 ? rawKey.substring(0, 27) + '...' : rawKey;
      let numVal = Number(row[selectedYAxis]);
      if (isNaN(numVal)) {
        numVal = 1;
      }

      if (!groupNumValues.has(key)) {
        groupNumValues.set(key, []);
      }
      groupNumValues.get(key).push(numVal);
    });

    let list = Array.from(groupNumValues.entries()).map(([name, valArray]) => {
      const computedValue = computeAggregationValue(valArray, aggregationMode, grandTotal);

      return {
        fullName: name,
        name: name.length > 15 ? name.substring(0, 14) + '…' : name,
        value: computedValue,
        recordCount: valArray.length
      };
    });

    if (xType === 'DATE') {
      list.sort((a, b) => new Date(a.fullName) - new Date(b.fullName));
    } else {
      list.sort((a, b) => b.value - a.value);
    }

    return {
      chartData: list.slice(0, 15),
      totalCategories: groupNumValues.size,
      overallSum: grandTotal
    };
  }, [rows, selectedXAxis, selectedYAxis, aggregationMode, xType]);

  // Executive Narrative & Smart Insights Generator
  const summaryInsights = useMemo(() => {
    if (!chartData || chartData.length === 0) return null;

    const totalMetricSum = chartData.reduce((acc, c) => acc + c.value, 0);
    const avgVal = totalMetricSum / chartData.length;
    
    const sorted = [...chartData].sort((a, b) => b.value - a.value);
    const leader = sorted[0] || { fullName: 'N/A', value: 0 };
    const lowest = sorted[sorted.length - 1] || { fullName: 'N/A', value: 0 };

    const leaderShare = totalMetricSum > 0 ? ((leader.value / totalMetricSum) * 100).toFixed(1) : 0;
    const top3Sum = sorted.slice(0, 3).reduce((acc, c) => acc + c.value, 0);
    const top3Ratio = totalMetricSum > 0 ? ((top3Sum / totalMetricSum) * 100).toFixed(1) : 0;
    const outliers = chartData.filter(c => c.value > avgVal * 2);

    return {
      totalMetricSum,
      avgVal: avgVal.toFixed(2),
      leader,
      lowest,
      leaderShare,
      top3Ratio,
      outliers,
      isValid: !(xType === 'TEXT' && yType === 'TEXT')
    };
  }, [chartData, xType, yType]);

  if (!rows || rows.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Interactive Chart Builder & BI Analytics</h2>
          <p className="font-lato text-muted-foreground text-sm mt-1">Configure X-Axis grouping, Y-Axis metrics, and aggregation methods with insights.</p>
        </div>

        <Card className="p-12 text-center border-dashed max-w-2xl mx-auto">
          <CardContent className="space-y-4 flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <BarChartIcon className="w-7 h-7" />
            </div>
            <h3 className="font-geomini text-xl font-bold text-foreground">No Dataset Uploaded Yet</h3>
            <p className="font-lato text-sm text-muted-foreground max-w-md">
              Please upload a CSV or Excel spreadsheet to build custom interactive charts and calculate aggregations.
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

  const COLORS = ['#3b82f6', '#2563eb', '#60a5fa', '#10b981', '#a855f7', '#f59e0b', '#ef4444', '#06b6d4', '#818cf8', '#f43f5e'];

  const getTypeBadge = (type) => {
    switch (type) {
      case 'NUMERIC': return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-mono text-[10px]">NUMERIC</Badge>;
      case 'DATE': return <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-mono text-[10px]">DATE</Badge>;
      case 'CATEGORICAL': return <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-mono text-[10px]">CATEGORICAL</Badge>;
      default: return <Badge variant="outline" className="font-mono text-[10px]">TEXT</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Interactive Chart Builder</h2>
            <Badge variant="secondary" className="gap-1 font-mono text-xs bg-primary/10 text-primary border-primary/20">
              <BarChart3 className="w-3.5 h-3.5" />
              Power BI Engine
            </Badge>
          </div>
          <p className="font-lato text-muted-foreground text-sm mt-1">Configure X-Axis grouping, Y-Axis metrics, and aggregation methods (including None) with executive insights.</p>
        </div>
      </div>

      {/* Classified Column Inspector Bar */}
      <Card className="p-4 border-border bg-card">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-geomini font-bold text-sm text-foreground">Detected Dataset Schema ({fields.length} Fields)</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {fields.map(f => (
            <div key={f} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/60 border border-border/60 text-xs font-mono">
              <span className="font-bold text-foreground truncate max-w-[120px]">{f}:</span>
              {getTypeBadge(columnTypes[f])}
            </div>
          ))}
        </div>
      </Card>

      {/* Interactive Chart Builder Control Panel */}
      <Card className="p-5 border-border bg-card shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Calculator className="w-4 h-4 text-primary" />
          <h3 className="font-geomini font-bold text-sm text-foreground uppercase tracking-wider">Visualization Controls & Aggregations</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 items-end">
          {/* 1. X-Axis Grouping */}
          <div>
            <label className="block text-xs font-mono text-muted-foreground mb-1.5 font-bold">1. X-Axis Grouping Field:</label>
            <Select value={selectedXAxis} onValueChange={setSelectedXAxis}>
              <SelectTrigger className="h-10 text-xs font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fields.map(f => (
                  <SelectItem key={f} value={f}>
                    <div className="flex items-center justify-between w-full gap-2">
                      <span>{f}</span>
                      <span className="text-[10px] text-muted-foreground font-semibold">({columnTypes[f]})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. Y-Axis Metric */}
          <div>
            <label className="block text-xs font-mono text-muted-foreground mb-1.5 font-bold">2. Y-Axis Metric Column:</label>
            <Select value={selectedYAxis} onValueChange={setSelectedYAxis}>
              <SelectTrigger className="h-10 text-xs font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fields.map(f => (
                  <SelectItem key={f} value={f}>
                    <div className="flex items-center justify-between w-full gap-2">
                      <span>{f}</span>
                      <span className="text-[10px] text-muted-foreground font-semibold">({columnTypes[f]})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 3. Aggregation Function (Including NONE) */}
          <div>
            <label className="block text-xs font-mono text-muted-foreground mb-1.5 font-bold">3. Aggregation Method:</label>
            <Select value={aggregationMode} onValueChange={setAggregationMode}>
              <SelectTrigger className="h-10 text-xs font-mono font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AGGREGATION_OPTIONS.map(agg => (
                  <SelectItem key={agg.id} value={agg.id} className={agg.id === 'NONE' ? 'font-bold text-primary' : ''}>
                    {agg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Chart Type Tabs */}
          <div>
            <label className="block text-xs font-mono text-muted-foreground mb-1.5 font-bold">Chart Format:</label>
            <Tabs value={chartType} onValueChange={setChartType} className="w-full">
              <TabsList className="grid grid-cols-4 w-full h-10">
                <TabsTrigger value="bar" className="text-xs relative">
                  Bar {recommendedChart === 'bar' && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-pulse" />}
                </TabsTrigger>
                <TabsTrigger value="line" className="text-xs relative">
                  Line {recommendedChart === 'line' && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-pulse" />}
                </TabsTrigger>
                <TabsTrigger value="pie" className="text-xs relative">
                  Pie {recommendedChart === 'pie' && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-pulse" />}
                </TabsTrigger>
                <TabsTrigger value="area" className="text-xs relative">
                  Area
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </Card>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="shadow-sm border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
            <CardDescription className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold">
              {aggregationMode === 'NONE' ? 'Raw Total' : 'Result'}
            </CardDescription>
            <Calculator className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary" />
          </CardHeader>
          <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-lg md:text-2xl font-extrabold text-primary truncate">
              {summaryInsights ? Number(summaryInsights.totalMetricSum.toFixed(1)).toLocaleString() : 0}
            </div>
            <p className="font-mono text-[11px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 truncate">
              {yLabelText}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
            <CardDescription className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold">Average</CardDescription>
            <Activity className="w-3.5 h-3.5 md:w-4 md:h-4 text-foreground" />
          </CardHeader>
          <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-lg md:text-2xl font-extrabold text-foreground truncate">
              {summaryInsights ? Number(summaryInsights.avgVal).toLocaleString() : 0}
            </div>
            <p className="font-mono text-[11px] md:text-xs text-muted-foreground mt-0.5 md:mt-1">Mean per Point</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
            <CardDescription className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold">Highest</CardDescription>
            <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-base md:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 truncate" title={summaryInsights?.leader.fullName}>
              {summaryInsights ? summaryInsights.leader.name : 'N/A'}
            </div>
            <p className="font-mono text-[11px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 truncate">
              {summaryInsights ? `${summaryInsights.leader.value.toLocaleString()} (${summaryInsights.leaderShare}%)` : ''}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 md:p-6">
            <CardDescription className="font-mono text-[10px] md:text-xs uppercase tracking-wider font-semibold">Plotted</CardDescription>
            <Layers className="w-3.5 h-3.5 md:w-4 md:h-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
            <div className="font-mono text-lg md:text-2xl font-extrabold text-purple-600 dark:text-purple-400">
              {chartData.length.toLocaleString()}
            </div>
            <p className="font-mono text-[11px] md:text-xs text-muted-foreground mt-0.5 md:mt-1">Points Plotted</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Split: Left Recharts Canvas | Right Insights Panel */}
      {xType === 'TEXT' && yType === 'TEXT' && chartData.length > 50 ? (
        <Card className="p-12 text-center border-dashed border-amber-300 bg-amber-50/20">
          <CardContent className="space-y-3 flex flex-col items-center justify-center">
            <AlertCircle className="w-10 h-10 text-amber-600 mb-1" />
            <h3 className="font-geomini text-lg font-bold text-foreground">Incompatible Column Selection</h3>
            <p className="font-lato text-sm text-muted-foreground max-w-md">
              Both "{selectedXAxis}" and "{selectedYAxis}" are high-cardinality text fields. Please select a Categorical or Date column for X-Axis, or a Numeric column for Y-Axis.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Recharts Canvas */}
          <Card className="lg:col-span-2 shadow-sm border-border bg-card">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between border-b border-border gap-2">
              <div>
                <CardTitle className="font-geomini text-lg font-bold text-foreground">
                  {yLabelText} by {xLabelText}
                </CardTitle>
                <CardDescription className="font-lato">
                  {aggregationMode === 'NONE' ? `Displaying ${chartData.length} raw unaggregated record data points` : `Aggregated over ${chartData.length} categories using ${aggTitle}`}
                </CardDescription>
              </div>
              
              {/* Explicit Axis Legend Indicators */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-200 border-blue-200 dark:border-blue-800">
                  <strong>Y-Axis:</strong> {yLabelText}
                </Badge>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800">
                  <strong>X-Axis:</strong> {xLabelText}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="w-full h-[420px]">
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart data={chartData} margin={{ top: 25, right: 30, left: 60, bottom: 65 }}>
                      <CartesianGrid 
                        strokeDasharray="4 4" 
                        stroke="currentColor" 
                        className="text-slate-300 dark:text-slate-700/80" 
                        vertical={true} 
                        horizontal={true} 
                      />
                      <XAxis 
                        dataKey="name" 
                        stroke="var(--muted-foreground)" 
                        fontSize={11} 
                        tickLine={false} 
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                      >
                        <Label 
                          value={`X-AXIS: ${xLabelText}`} 
                          offset={-20} 
                          position="insideBottom" 
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </XAxis>
                      <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false}>
                        <Label 
                          value={`Y-AXIS: ${yLabelText}`} 
                          angle={-90} 
                          position="insideLeft" 
                          offset={-45}
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </YAxis>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', borderColor: 'var(--border)', color: 'var(--foreground)', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}
                        formatter={(val, name, item) => [val.toLocaleString(), item.payload.fullName]}
                      />
                      <Bar dataKey="value" fill="#004ac6" radius={[6, 6, 0, 0]}>
                        <LabelList 
                          dataKey="value" 
                          position="top" 
                          formatter={(val) => typeof val === 'number' ? val.toLocaleString() : val}
                          style={{ fill: 'var(--foreground)', fontSize: '11px', fontWeight: 700 }}
                        />
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : chartType === 'line' ? (
                    <LineChart data={chartData} margin={{ top: 25, right: 30, left: 60, bottom: 65 }}>
                      <CartesianGrid 
                        strokeDasharray="4 4" 
                        stroke="currentColor" 
                        className="text-slate-300 dark:text-slate-700/80" 
                        vertical={true} 
                        horizontal={true} 
                      />
                      <XAxis 
                        dataKey="name" 
                        stroke="var(--muted-foreground)" 
                        fontSize={11} 
                        tickLine={false} 
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                      >
                        <Label 
                          value={`X-AXIS: ${xLabelText}`} 
                          offset={-20} 
                          position="insideBottom" 
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </XAxis>
                      <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false}>
                        <Label 
                          value={`Y-AXIS: ${yLabelText}`} 
                          angle={-90} 
                          position="insideLeft" 
                          offset={-45}
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </YAxis>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                        formatter={(val, name, item) => [val.toLocaleString(), item.payload.fullName]}
                      />
                      <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5, fill: '#3b82f6' }} />
                    </LineChart>
                  ) : chartType === 'area' ? (
                    <AreaChart data={chartData} margin={{ top: 25, right: 30, left: 60, bottom: 65 }}>
                      <CartesianGrid 
                        strokeDasharray="4 4" 
                        stroke="currentColor" 
                        className="text-slate-300 dark:text-slate-700/80" 
                        vertical={true} 
                        horizontal={true} 
                      />
                      <XAxis 
                        dataKey="name" 
                        stroke="var(--muted-foreground)" 
                        fontSize={11} 
                        tickLine={false} 
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                      >
                        <Label 
                          value={`X-AXIS: ${xLabelText}`} 
                          offset={-20} 
                          position="insideBottom" 
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </XAxis>
                      <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false}>
                        <Label 
                          value={`Y-AXIS: ${yLabelText}`} 
                          angle={-90} 
                          position="insideLeft" 
                          offset={-45}
                          style={{ textAnchor: 'middle', fill: 'var(--foreground)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.05em' }} 
                        />
                      </YAxis>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                        formatter={(val, name, item) => [val.toLocaleString(), item.payload.fullName]}
                      />
                      <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#2563eb" fillOpacity={0.35} />
                    </AreaChart>
                  ) : (
                    <RechartsPieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={115}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '12px', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                        formatter={(val, name, item) => [val.toLocaleString(), item.payload.fullName]}
                      />
                      <Legend />
                    </RechartsPieChart>
                  )}
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Right 1 Col: Insights Panel */}
          <Card className="shadow-sm border-border bg-card flex flex-col justify-between">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                <CardTitle className="font-geomini text-base font-bold text-foreground">Executive Insights</CardTitle>
              </div>
              <CardDescription className="font-lato text-xs">Automated takeaways for decision making</CardDescription>
            </CardHeader>

            <CardContent className="p-5 space-y-5 text-xs font-lato">
              {summaryInsights && (
                <>
                  {/* Dominant Leader Highlight */}
                  <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800 space-y-1.5">
                    <div className="flex items-center justify-between text-blue-700 dark:text-blue-300 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Highest Data Point
                      </span>
                      <span className="font-mono text-xs">{summaryInsights.leaderShare}%</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      <span className="font-bold text-primary">{summaryInsights.leader.fullName}</span> has the highest metric value at <span className="font-mono font-bold">{summaryInsights.leader.value.toLocaleString()}</span>.
                    </p>
                  </div>

                  {/* Concentration Observation */}
                  <div className="space-y-2 pt-1">
                    <h4 className="font-geomini font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      Key Business Observations
                    </h4>
                    <ul className="space-y-2 text-muted-foreground leading-relaxed pl-1">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span>
                          <strong className="text-foreground">Top 3 Share:</strong> The top 3 items account for <strong className="text-foreground">{summaryInsights.top3Ratio}%</strong> of total plotted metrics.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span>
                          <strong className="text-foreground">Benchmark Mean:</strong> The overall average value across points is <strong className="text-foreground">{summaryInsights.avgVal}</strong>.
                        </span>
                      </li>
                      {summaryInsights.outliers.length > 0 && (
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                          <span className="text-rose-600 dark:text-rose-400 font-medium">
                            <strong>Anomaly Alert:</strong> Detected {summaryInsights.outliers.length} high-value outlier data point.
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Executive Actionable Takeaway */}
                  <div className="p-3 rounded-xl bg-muted/70 border border-border space-y-1 mt-auto">
                    <span className="font-bold text-foreground block text-[11px] uppercase tracking-wider">Executive Action</span>
                    <p className="text-foreground dark:text-slate-200 text-[11px] leading-normal font-medium">
                      Focus resource allocation on top performer <strong className="text-primary">{summaryInsights.leader.name}</strong> while optimizing distribution across remaining groups.
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
