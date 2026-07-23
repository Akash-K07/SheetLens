import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../components/ui/select';
import { toast } from 'sonner';
import { 
  Binary, 
  PlusCircle, 
  Upload, 
  Type, 
  Calculator, 
  FilePlus,
  Trash2,
  Columns
} from 'lucide-react';

export const Formulas = () => {
  const { rows, addCalculatedColumn, deleteColumn, setActiveTab } = useData();

  const hasData = rows && rows.length > 0;
  const fields = hasData ? Object.keys(rows[0]) : [];

  const [columnName, setColumnName] = useState('');
  const [sourceColumn, setSourceColumn] = useState('');
  const [formulaType, setFormulaType] = useState('UPPER');
  const [operand, setOperand] = useState('');

  const targetColumn = sourceColumn || (fields[0] || '');

  const handleCreateColumn = (e) => {
    e.preventDefault();
    if (!columnName.trim()) {
      toast.error('Please enter a name for the new column.');
      return;
    }
    if (!targetColumn) {
      toast.error('Please select a target source column.');
      return;
    }

    addCalculatedColumn(columnName.trim(), formulaType, targetColumn, operand);
    toast.success(`Calculated column "${columnName.trim()}" added to dataset!`);
    setColumnName('');
  };

  const handleDeleteColumn = (field) => {
    if (fields.length <= 1) {
      toast.error('Cannot delete the last remaining column in the dataset.');
      return;
    }
    deleteColumn(field);
    toast.success(`Column "${field}" removed from dataset.`);
  };

  if (!hasData) {
    return (
      <div className="space-y-8 max-w-4xl">
        <div>
          <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Formulas & Calculated Columns</h2>
          <p className="font-lato text-muted-foreground text-sm mt-1">Transform fields, construct new derived columns, or delete existing columns.</p>
        </div>

        <Card className="p-12 text-center border-dashed max-w-2xl mx-auto">
          <CardContent className="space-y-4 flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
              <Binary className="w-7 h-7" />
            </div>
            <h3 className="font-geomini text-xl font-bold text-foreground">No Dataset Uploaded Yet</h3>
            <p className="font-lato text-sm text-muted-foreground max-w-md">
              Please upload a CSV or Excel spreadsheet to calculate new fields, transform string formats, or manage dataset columns.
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

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="font-geomini text-2xl md:text-3xl font-bold text-foreground">Formulas & Column Management</h2>
        <p className="font-lato text-muted-foreground text-sm mt-1">Transform fields, construct new derived columns, or delete unwanted dataset columns.</p>
      </div>

      {/* Formula Builder Form Card */}
      <Card className="shadow-sm border-border bg-card">
        <CardHeader>
          <CardTitle className="font-geomini text-lg font-bold">Construct Calculated Column</CardTitle>
          <CardDescription className="font-lato">Select a target column and formula type to create a new derived dataset field.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateColumn} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-mono font-bold text-foreground mb-2">New Column Name</label>
                <Input 
                  type="text" 
                  placeholder="e.g. UPPER_NAME, SPEND_WITH_TAX" 
                  value={columnName}
                  onChange={(e) => setColumnName(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-foreground mb-2">Source Target Column</label>
                <Select value={targetColumn} onValueChange={setSourceColumn}>
                  <SelectTrigger className="h-10 text-sm font-mono">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fields.map(f => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-mono font-bold text-foreground mb-2">Formula Operation</label>
                <Select value={formulaType} onValueChange={setFormulaType}>
                  <SelectTrigger className="h-10 text-sm font-mono">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPPER">UPPERCASE (String)</SelectItem>
                    <SelectItem value="LOWER">LOWERCASE (String)</SelectItem>
                    <SelectItem value="TRIM">TRIM WHITESPACE (String)</SelectItem>
                    <SelectItem value="MULTIPLY">MULTIPLY BY CONSTANT (Math)</SelectItem>
                    <SelectItem value="ADD">ADD CONSTANT (Math)</SelectItem>
                    <SelectItem value="PREFIX">PREFIX TEXT (String)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(formulaType === 'MULTIPLY' || formulaType === 'ADD' || formulaType === 'PREFIX') && (
                <div>
                  <label className="block text-xs font-mono font-bold text-foreground mb-2">Value / Constant Operand</label>
                  <Input 
                    type="text" 
                    placeholder={formulaType === 'PREFIX' ? 'e.g. ID_' : 'e.g. 1.15'} 
                    value={operand}
                    onChange={(e) => setOperand(e.target.value)}
                    className="h-10 text-sm"
                    required
                  />
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" className="gap-2 font-medium shadow-sm">
                <PlusCircle className="w-4 h-4" />
                Add Calculated Column
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Active Columns List & Removal Card */}
      <Card className="shadow-sm border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Columns className="w-5 h-5 text-primary" />
              <CardTitle className="font-geomini text-lg font-bold">Active Dataset Columns ({fields.length})</CardTitle>
            </div>
            <CardDescription className="font-lato text-xs">Remove any unwanted or calculated columns from memory</CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-xs">{fields.length} Columns</Badge>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {fields.map(field => (
              <div 
                key={field} 
                className="flex items-center justify-between p-3 rounded-xl bg-muted/60 border border-border/80 group hover:border-primary/50 transition-all"
              >
                <div className="truncate min-w-0 pr-2">
                  <span className="font-mono font-bold text-xs text-foreground truncate block" title={field}>{field}</span>
                  <span className="text-[10px] text-muted-foreground block truncate">
                    Sample: {String(rows[0]?.[field] ?? 'N/A').substring(0, 15)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteColumn(field)}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 transition-colors"
                  title={`Delete column ${field}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Formula Presets Cheat Sheet */}
      <section className="space-y-4 pt-2">
        <h3 className="font-geomini text-lg font-bold text-foreground">Supported Formula Operations</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 border-border bg-card">
            <div className="flex items-center gap-2 mb-2 text-primary font-bold text-sm">
              <Type className="w-4 h-4" />
              String Transforms
            </div>
            <p className="font-lato text-xs text-muted-foreground">Convert text values to UPPERCASE, lowercase, or trim extraneous whitespace.</p>
          </Card>

          <Card className="p-4 border-border bg-card">
            <div className="flex items-center gap-2 mb-2 text-primary font-bold text-sm">
              <Calculator className="w-4 h-4" />
              Math Operators
            </div>
            <p className="font-lato text-xs text-muted-foreground">Multiply numeric fields by scalar multipliers (e.g. Tax rates) or add constant offsets.</p>
          </Card>

          <Card className="p-4 border-border bg-card">
            <div className="flex items-center gap-2 mb-2 text-primary font-bold text-sm">
              <FilePlus className="w-4 h-4" />
              Text Prefixing
            </div>
            <p className="font-lato text-xs text-muted-foreground">Prepend custom identification codes or string tags to customer IDs and text rows.</p>
          </Card>
        </div>
      </section>
    </div>
  );
};
