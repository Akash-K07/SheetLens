import React from 'react';
import { DataProvider, useData } from './context/DataContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { UploadExplorer } from './pages/UploadExplorer';
import { DataQuality } from './pages/DataQuality';
import { DataAnalysis } from './pages/DataAnalysis';
import { Formulas } from './pages/Formulas';
import { Toaster } from './components/ui/sonner';

const MainContent = () => {
  const { activeTab } = useData();

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <Home />;
      case 'explorer':
        return <UploadExplorer />;
      case 'quality':
        return <DataQuality />;
      case 'analysis':
        return <DataAnalysis />;
      case 'formulas':
        return <Formulas />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="flex-1 md:ml-[260px] pt-16 md:pt-6 p-3 md:p-8 pb-20 md:pb-12 max-w-container-max mx-auto w-full min-h-screen">
      <Header />
      <main className="pb-12">
        {renderPage()}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <DataProvider>
      <div className="bg-background text-foreground font-body-md min-h-screen flex selection:bg-primary/20 selection:text-primary">
        <Sidebar />
        <MainContent />
        <Toaster position="top-right" richColors />
      </div>
    </DataProvider>
  );
}
