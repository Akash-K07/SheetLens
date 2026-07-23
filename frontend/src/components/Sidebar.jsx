import React from 'react';
import { useData } from '../context/DataContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { DocumentationModal } from './DocumentationModal';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  ShieldCheck, 
  BarChart3, 
  Binary, 
  Plus, 
  FileText, 
  HelpCircle,
  Layers
} from 'lucide-react';

export const Sidebar = () => {
  const { activeTab, setActiveTab } = useData();

  const navItems = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'explorer', label: 'Data Explorer', icon: FileSpreadsheet },
    { id: 'quality', label: 'Data Quality', icon: ShieldCheck },
    { id: 'analysis', label: 'Analysis Dashboard', icon: BarChart3 },
    { id: 'formulas', label: 'Formulas & Math', icon: Binary }
  ];

  return (
    <nav className="hidden md:flex flex-col py-6 px-4 bg-card border-r border-border fixed left-0 top-0 h-full w-[260px] z-40 shadow-xs transition-colors duration-300">
      {/* Brand Header */}
      <div 
        className="mb-6 flex items-center gap-3 px-2 cursor-pointer transition-all hover:opacity-90 group" 
        onClick={() => setActiveTab('home')}
      >
        <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-extrabold text-base shadow-md group-hover:scale-105 transition-transform">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-geomini font-extrabold text-lg leading-tight text-foreground tracking-tight">SheetLens</h1>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-semibold"></Badge>
          </div>
          <p className="text-xs text-muted-foreground font-lato">Analysis Workspace</p>
        </div>
      </div>

      {/* New Analysis Action Button */}
      <Button 
        onClick={() => setActiveTab('explorer')}
        className="w-full mb-6 gap-2 shadow-sm font-semibold text-sm h-10 transition-all hover:scale-[1.02] active:scale-95"
      >
        <Plus className="w-4 h-4" />
        New Analysis
      </Button>

      <Separator className="mb-4" />

      {/* Navigation Links */}
      <ul className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all text-sm font-medium text-left ${
                  isActive
                    ? 'bg-primary/10 text-primary font-bold border-l-4 border-primary shadow-xs'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Footer Info Links */}
      <div className="mt-auto pt-4 border-t border-border space-y-1 text-xs text-muted-foreground">
        <DocumentationModal>
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors text-left font-lato">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <span>Documentation</span>
          </button>
        </DocumentationModal>

        <DocumentationModal>
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors text-left font-lato">
            <HelpCircle className="w-4 h-4 text-muted-foreground" />
            <span>Help & FAQs</span>
          </button>
        </DocumentationModal>
      </div>
    </nav>
  );
};
