import React, { useState, useEffect } from 'react';
import { ChevronRight, Laptop, Coffee, Wrench, Languages, Sparkles, FolderOpen } from 'lucide-react';
import { api } from '../api';
import { Category } from '../types';

interface CategoriesViewProps {
  onNavigate: (view: string, params?: any) => void;
}

export default function CategoriesView({ onNavigate }: CategoriesViewProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoading(true);
        const res = await api.getCategories();
        setCategories(res);
      } catch (e) {
        console.error('Error loading categories:', e);
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  // Map Category Icon text names to Lucide icons
  const getCategoryIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Laptop': return <Laptop className="w-5 h-5" />;
      case 'Coffee': return <Coffee className="w-5 h-5" />;
      case 'Wrench': return <Wrench className="w-5 h-5" />;
      case 'Languages': return <Languages className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      default: return <FolderOpen className="w-5 h-5" />;
    }
  };

  const handleSubcategoryClick = (subId: number, name: string) => {
    onNavigate('courses', { subcategoryId: subId, title: name });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      
      {/* 6.13 Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#8b8f88] mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">Home</button>
        <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
        <span className="font-bold text-[#1c1f1d]">Categories</span>
      </div>

      {/* Title + Intro Header */}
      <div className="flex flex-col gap-2.5 mb-12 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#1c1f1d] tracking-tight">
          Explore Skill Ecosystems
        </h1>
        <p className="text-[#41463f] text-sm md:text-base leading-relaxed">
          Navigate the complete register of vocational sub-disciplines currently offering active batches, seat placements, and CTEVT standard examinations in Nepal.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-[#0b2f8c] border-t-transparent animate-spin" />
          <p className="text-xs text-[#8b8f88] font-medium">Loading catalog hierarchy...</p>
        </div>
      ) : (
        <div className="flex flex-col gap-14">
          {categories.map((cat, idx) => {
            const subs = cat.subcategories || [];
            
            return (
              <section key={cat.id} className="border-b border-[#ecebe4] pb-10 last:border-0 last:pb-0">
                
                {/* Group Section Header with icon, title, count */}
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-[#e9edf9] text-[#0b2f8c] flex items-center justify-center">
                    {getCategoryIcon(cat.icon)}
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#1c1f1d]">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-[#8b8f88] font-medium">
                      {subs.length} sub-disciplines available
                    </p>
                  </div>
                </div>

                {/* 4-col Category/Subcategory cards grid */}
                {subs.length === 0 ? (
                  <div className="bg-[#f5f5f2] border border-dashed border-[#e1dfd6] p-6 rounded-2xl text-center text-xs text-[#8b8f88]">
                    No active subcategories registered in this sector.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {subs.map((sub) => (
                      <div 
                        key={sub.id}
                        onClick={() => handleSubcategoryClick(sub.id, sub.name)}
                        className="bg-white border border-[#ecebe4] hover:border-[#0b2f8c] hover:-translate-y-0.5 rounded-[15px] p-5 cursor-pointer transition-all hover:shadow-sm flex flex-col justify-between h-28 group"
                      >
                        <h3 className="font-bold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-snug">
                          {sub.name}
                        </h3>
                        
                        <span className="text-[11px] font-bold text-[#0b2f8c] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                          <span>View Courses</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    ))}
                  </div>
                )}

              </section>
            );
          })}
        </div>
      )}

    </div>
  );
}
