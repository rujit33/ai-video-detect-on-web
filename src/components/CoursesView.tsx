import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, Search, SlidersHorizontal, BookOpen, Clock, 
  User, Star, Sparkles, Filter, ShieldAlert
} from 'lucide-react';
import { api } from '../api';
import { Course, Category } from '../types';

interface CoursesViewProps {
  onNavigate: (view: string, params?: any) => void;
  initialFilters?: {
    search?: string;
    subcategoryId?: number;
    title?: string;
  };
}

export default function CoursesView({ onNavigate, initialFilters }: CoursesViewProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(initialFilters?.search || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState<number | null>(initialFilters?.subcategoryId || null);
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedPriceLimit, setSelectedPriceLimit] = useState<number>(30000);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [coursesRes, catsRes] = await Promise.all([
          api.getCourses(),
          api.getCategories(),
        ]);
        setCourses(coursesRes.data || []);
        setCategories(catsRes);
      } catch (e) {
        console.error('Error loading courses catalog:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [initialFilters]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedSubcategory(null);
    setSelectedLevel('all');
    setSelectedPriceLimit(30000);
  };

  // Filter Logic
  const filteredCourses = courses.filter(course => {
    if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase()) && !course.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (selectedSubcategory && course.subcategory_id !== selectedSubcategory) {
      return false;
    }
    if (selectedLevel !== 'all' && course.level !== selectedLevel) {
      return false;
    }
    if (course.price > selectedPriceLimit) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#8b8f88] mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">Home</button>
        <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
        <span className="font-bold text-[#1c1f1d]">Courses</span>
      </div>

      {/* Intro Header */}
      <div className="flex flex-col gap-2.5 mb-10 max-w-2xl">
        <h1 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
          {initialFilters?.title ? `Courses in ${initialFilters.title}` : 'Popular Skill Training Courses'}
        </h1>
        <p className="text-[#41463f] text-sm leading-relaxed">
          Search, compare, and apply for certified multi-disciplinary training courses in Nepal. Filter by skill levels, maximum pricing ceilings, and available batch slots.
        </p>
      </div>

      {/* Sidebar + Results Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* FILTERS COLUMN (3 cols) */}
        <aside className="lg:col-span-3 bg-white border border-[#ecebe4] rounded-[16px] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-extrabold text-sm text-[#1c1f1d] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0b2f8c]" />
              <span>Filters</span>
            </h3>
            <button 
              onClick={handleClearFilters}
              className="text-xs text-[#0b2f8c] font-bold bg-transparent border-0 cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {/* Search filter input */}
            <div>
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-2.5">
                Keyword
              </span>
              <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-lg px-3 py-2 flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-[#8b8f88]" />
                <input 
                  type="text" 
                  placeholder="e.g., barista, full stack"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-0 text-xs w-full focus:outline-none"
                />
              </div>
            </div>

            {/* Subcategory Select */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-2.5">
                Sub-Discipline
              </span>
              <select
                value={selectedSubcategory || ''}
                onChange={(e) => setSelectedSubcategory(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full text-xs text-[#41463f] bg-[#f5f5f2] border border-[#e1dfd6] rounded-lg p-2.5 focus:outline-none"
              >
                <option value="">All Fields</option>
                {categories.map(cat => (
                  <optgroup key={cat.id} label={cat.name}>
                    {(cat.subcategories || []).map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Level Selector */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-2.5">
                Difficulty Level
              </span>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'all', label: 'All Levels' },
                  { id: 'beginner', label: 'Beginner Course' },
                  { id: 'intermediate', label: 'Intermediate' },
                  { id: 'advanced', label: 'Advanced Masterclass' },
                ].map(lvl => (
                  <label key={lvl.id} className="flex items-center gap-2 text-xs font-medium text-[#41463f] cursor-pointer">
                    <input 
                      type="radio" 
                      name="level" 
                      checked={selectedLevel === lvl.id}
                      onChange={() => setSelectedLevel(lvl.id)}
                      className="accent-[#0b2f8c]"
                    />
                    <span>{lvl.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fee Limit Range */}
            <div className="border-t border-[#ecebe4] pt-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-2">
                <span>Max Syllabus Fee</span>
                <span className="text-[#1c1f1d] font-mono">रू {selectedPriceLimit.toLocaleString()}</span>
              </div>
              <input 
                type="range"
                min="5000"
                max="30000"
                step="1000"
                value={selectedPriceLimit}
                onChange={(e) => setSelectedPriceLimit(parseInt(e.target.value))}
                className="w-full accent-[#0b2f8c]"
              />
            </div>

          </div>
        </aside>

        {/* LISTINGS COLUMN (9 cols) */}
        <main className="lg:col-span-9 flex flex-col gap-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-8 h-8 rounded-full border-4 border-[#0b2f8c] border-t-transparent animate-spin" />
              <p className="text-xs text-[#8b8f88] font-medium font-sans">Querying vocational database...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="bg-white border border-[#ecebe4] rounded-2xl p-16 text-center flex flex-col items-center gap-4">
              <BookOpen className="w-10 h-10 text-[#b4b2a9]" />
              <div>
                <h4 className="font-extrabold text-sm text-[#1c1f1d]">No Skill Courses Found</h4>
                <p className="text-xs text-[#8b8f88] mt-1 max-w-xs mx-auto">
                  No courses matched your exact filter constraints. Try resetting the pricing ceiling or changing search parameters.
                </p>
              </div>
              <button 
                onClick={handleClearFilters}
                className="bg-[#0b2f8c] text-white text-xs font-bold rounded-xl px-5 py-2.5 mt-2"
              >
                Reset catalog filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredCourses.map((course) => {
                const totalSeats = (course.batches || []).reduce((sum, b) => sum + (b.available_seats || 0), 0);
                
                return (
                  <div 
                    key={course.id}
                    onClick={() => onNavigate('detail', { id: course.id, type: 'course' })}
                    className="bg-white border border-[#ecebe4] hover:border-[#0b2f8c] rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 cursor-pointer transition-all hover:shadow-sm group"
                  >
                    {/* Left: Info Block */}
                    <div className="flex items-start gap-4 min-w-0">
                      {/* Icon chip */}
                      <div className="w-12 h-12 rounded-xl bg-[#e9edf9] text-[#0b2f8c] flex items-center justify-center font-bold text-lg shrink-0 mt-0.5">
                        {course.title[0]}
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] font-bold text-[#d9a826] bg-[#fbf2da] px-2 py-0.5 rounded uppercase tracking-wider">
                            {course.level}
                          </span>
                          <span className="text-[10.5px] font-medium text-[#5b605c]">
                            {course.subcategory?.name || 'Vocational Study'}
                          </span>
                        </div>
                        
                        <h3 className="font-extrabold text-base text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-tight mb-1.5">
                          {course.title}
                        </h3>
                        
                        <p className="text-xs text-[#5b605c] line-clamp-1 mb-3.5">
                          {course.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-[11px] text-[#8b8f88] font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#b4b2a9]" />
                            <span>{course.duration || '3 Months'}</span>
                          </span>
                          <span>&bull;</span>
                          <span className="text-[#0b2f8c] font-bold">
                            {course.vendorProfile?.institute_name || 'Broadway Infosys'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions and pricing */}
                    <div className="flex md:flex-col items-end justify-between md:justify-center w-full md:w-auto shrink-0 border-t border-[#f0eee7] md:border-0 pt-4 md:pt-0 gap-2">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] text-[#8b8f88] block uppercase font-bold tracking-wider">Course Fees</span>
                        <span className="font-extrabold text-lg text-[#0b2f8c]">ルー {course.price.toLocaleString()}</span>
                      </div>
                      
                      <div className="bg-[#fbf2da] border border-[#d9a826]/10 text-[#c4781a] font-bold px-2.5 py-1 rounded-lg text-[10px] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#d9a826] animate-pulse" />
                        <span>{totalSeats || 12} Seats remaining</span>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </main>

      </div>

    </div>
  );
}
