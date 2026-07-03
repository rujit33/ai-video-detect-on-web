import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import CategoriesView from './components/CategoriesView';
import InstitutesView from './components/InstitutesView';
import CoursesView from './components/CoursesView';
import CompareView from './components/CompareView';
import DetailView from './components/DetailView';
import DashboardView from './components/DashboardView';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('home');
  const [viewParams, setViewParams] = useState<any>(null);
  const [compareList, setCompareList] = useState<any[]>([]);

  // Smooth Navigation Handler
  const handleNavigate = (viewId: string, params: any = null) => {
    setViewParams(params);
    setCurrentView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveView = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomeView 
            onNavigate={handleNavigate} 
            onSetCompare={setCompareList}
            compareList={compareList}
          />
        );
      case 'categories':
        return (
          <CategoriesView 
            onNavigate={handleNavigate} 
          />
        );
      case 'institutes':
        return (
          <InstitutesView 
            onNavigate={handleNavigate} 
            onSetCompare={setCompareList}
            compareList={compareList}
            initialLocationFilter={viewParams?.location || ''}
          />
        );
      case 'courses':
        return (
          <CoursesView 
            onNavigate={handleNavigate} 
            initialFilters={viewParams}
          />
        );
      case 'compare':
        return (
          <CompareView 
            onNavigate={handleNavigate} 
            compareList={compareList}
            onSetCompare={setCompareList}
          />
        );
      case 'detail':
        return (
          <DetailView 
            id={viewParams?.id || 1}
            type={viewParams?.type || 'vendor'}
            onNavigate={handleNavigate} 
            compareList={compareList}
            onSetCompare={setCompareList}
          />
        );
      case 'dashboard':
        return (
          <DashboardView 
            onNavigate={handleNavigate} 
          />
        );
      default:
        return <HomeView onNavigate={handleNavigate} onSetCompare={setCompareList} compareList={compareList} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-[#1c1f1d] flex flex-col font-sans">
      
      {/* Sticky Navigation Header */}
      <Header 
        currentView={currentView} 
        onNavigate={handleNavigate} 
      />

      {/* Primary Page Layout Body with beautiful spring slide-fade transitions */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderActiveView()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Permanent visual footer segment */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
}
