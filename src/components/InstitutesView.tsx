import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, Search, SlidersHorizontal, Map, Grid, List, 
  MapPin, Star, CheckCircle, ChevronDown, Sparkles
} from 'lucide-react';
import { api } from '../api';
import { VendorProfile, Course } from '../types';
import PlaceholderImage from './PlaceholderImage';

interface InstitutesViewProps {
  onNavigate: (view: string, params?: any) => void;
  onSetCompare: (institutes: any[]) => void;
  compareList: any[];
  initialLocationFilter?: string;
}

export default function InstitutesView({ 
  onNavigate, onSetCompare, compareList, initialLocationFilter = '' 
}: InstitutesViewProps) {
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState(initialLocationFilter);
  const [selectedClassMode, setSelectedClassMode] = useState<'all' | 'physical' | 'online'>('all');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [feeRange, setFeeRange] = useState<number>(30000);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'name'>('rating');
  const [isGridView, setIsGridView] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [vRes, cRes] = await Promise.all([
          api.getVendors(),
          api.getCourses(),
        ]);
        setVendors(vRes);
        setCourses(cRes.data || []);
      } catch (e) {
        console.error('Error loading institutes data:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleClearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedLocation('');
    setSelectedClassMode('all');
    setSelectedRating(null);
    setFeeRange(30000);
    setSearchQuery('');
  };

  const toggleCategoryFilter = (catName: string) => {
    setSelectedCategories(prev => 
      prev.includes(catName) ? prev.filter(c => c !== catName) : [...prev, catName]
    );
  };

  // Filter & Sort Logic
  const filteredVendors = vendors.filter(vendor => {
    // 1. Search Query
    if (searchQuery && !vendor.institute_name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // 2. Location
    if (selectedLocation && !vendor.address?.toLowerCase().includes(selectedLocation.toLowerCase())) {
      return false;
    }
    // 3. Category Filter
    if (selectedCategories.length > 0) {
      const instCourses = courses.filter(c => c.vendor_profile_id === vendor.id);
      const subcatMatches = instCourses.some(c => selectedCategories.includes(c.title.split(' ')[0]));
      // Also map typical fallback categories
      if (vendor.institute_name.includes('IT') && selectedCategories.includes('Information Technology')) return true;
      if (vendor.institute_name.includes('Culinary') && selectedCategories.includes('Hospitality & Culinary')) return true;
      if (!subcatMatches) return false;
    }
    
    return true;
  });

  const sortedVendors = [...filteredVendors].sort((a, b) => {
    if (sortBy === 'name') {
      return a.institute_name.localeCompare(b.institute_name);
    }
    // default rating
    return 1; // mock stable sorting
  });

  const handleAddToCompare = (vendor: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (compareList.some(item => item.id === vendor.id)) {
      onSetCompare(compareList.filter(item => item.id !== vendor.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare up to 3 institutes at once.');
        return;
      }
      onSetCompare([...compareList, vendor]);
    }
  };

  return (
    <div className="max-w-[1340px] mx-auto px-6 py-6 animate-fade-in">
      
      {/* Listing Toolbar + Breadcrumbs */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center gap-1.5 text-xs text-[#8b8f88]">
          <button onClick={() => onNavigate('home')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">Home</button>
          <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
          <span className="font-bold text-[#1c1f1d]">Institutes</span>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 bg-white border border-[#e1dfd6] rounded-xl px-4 py-2.5 w-full md:w-96 shadow-sm">
            <Search className="w-4 h-4 text-[#8b8f88]" />
            <input 
              type="text" 
              placeholder="Search institutes by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-xs focus:outline-none w-full text-[#1c1f1d]"
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3.5">
            {/* Sort Control */}
            <div className="flex items-center gap-1.5 bg-white border border-[#e1dfd6] px-3 py-2 rounded-xl text-xs font-semibold text-[#41463f]">
              <span>Sort:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-0 focus:outline-none pr-1 text-[#0b2f8c] cursor-pointer"
              >
                <option value="rating">Top Rated ▾</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>

            {/* Grid/List View Toggler */}
            <div className="bg-[#f5f5f2] p-1 rounded-xl flex items-center gap-1">
              <button 
                onClick={() => setIsGridView(true)}
                className={`p-1.5 rounded-lg transition-all ${isGridView ? 'bg-white text-[#0b2f8c] shadow-sm' : 'text-[#8b8f88]'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsGridView(false)}
                className={`p-1.5 rounded-lg transition-all ${!isGridView ? 'bg-white text-[#0b2f8c] shadow-sm' : 'text-[#8b8f88]'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Structural Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* COLUMN 1: Sticky Filter Sidebar (3 cols) */}
        <aside className="lg:col-span-3 sticky top-22 bg-white border border-[#ecebe4] rounded-[16px] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-extrabold text-sm text-[#1c1f1d] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0b2f8c]" />
              <span>Filters</span>
            </h3>
            <button 
              onClick={handleClearAllFilters}
              className="text-xs text-[#0b2f8c] hover:text-[#082567] font-bold bg-transparent border-0 cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <div className="flex flex-col gap-5">
            
            {/* Filter Section 1: Checkbox List Categories */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-3">
                Skill Category
              </span>
              <div className="flex flex-col gap-2.5">
                {[
                  'Information Technology',
                  'Hospitality & Culinary',
                  'Engineering & Trades',
                  'Language & Test Prep',
                  'Beauty & Fashion'
                ].map((catName) => {
                  const isChecked = selectedCategories.includes(catName);
                  return (
                    <label key={catName} className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#41463f] select-none">
                      {/* Custom 17x17px rounded checkbox */}
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => toggleCategoryFilter(catName)}
                        className="sr-only" 
                      />
                      <div className={`w-[17px] h-[17px] rounded-[5px] transition-all flex items-center justify-center shrink-0 ${
                        isChecked 
                          ? 'bg-[#0b2f8c] border-2 border-[#0b2f8c]' 
                          : 'border-2 border-[#d8d6cc] bg-white'
                      }`}>
                        {isChecked && (
                          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        )}
                      </div>
                      <span>{catName}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Filter Section 2: Dropdown-style location */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-3">
                Hub Location
              </span>
              <div className="relative">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full text-xs text-[#41463f] bg-[#f5f5f2] border border-[#e1dfd6] rounded-lg p-2.5 appearance-none focus:outline-none focus:border-[#0b2f8c]"
                >
                  <option value="">All Locations</option>
                  <option value="Kathmandu">Kathmandu, Nepal</option>
                  <option value="Lalitpur">Lalitpur, Nepal</option>
                  <option value="Pokhara">Pokhara, Nepal</option>
                  <option value="Bhaktapur">Bhaktapur, Nepal</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#8b8f88] absolute right-2.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Filter Section 3: Pill/chip toggle groups */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-3">
                Class Mode
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Modes' },
                  { id: 'physical', label: 'Physical only' },
                  { id: 'online', label: 'Online/Hybrid' },
                ].map((mode) => {
                  const isSel = selectedClassMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => setSelectedClassMode(mode.id as any)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                        isSel 
                          ? 'bg-[#0b2f8c] border-[#0b2f8c] text-white' 
                          : 'bg-white border-[#d8d6cc] text-[#41463f] hover:border-[#0b2f8c]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Section 4: Fee Range Slider */}
            <div className="border-t border-[#ecebe4] pt-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-3">
                <span>Fee Range limit</span>
                <span className="text-[#1c1f1d] font-mono normal-case">रू {feeRange.toLocaleString()}</span>
              </div>
              <input 
                type="range" 
                min="5000" 
                max="50000" 
                step="2000"
                value={feeRange}
                onChange={(e) => setFeeRange(parseInt(e.target.value))}
                className="w-full accent-[#0b2f8c] h-1.5 bg-[#ecebe4] rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex items-center justify-between text-[9px] text-[#8b8f88] mt-1 font-mono">
                <span>रू 5k</span>
                <span>रू 50k</span>
              </div>
            </div>

            {/* Filter Section 5: Rating quick-filter chips */}
            <div className="border-t border-[#ecebe4] pt-4">
              <span className="block text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider mb-3">
                Review Ratings
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[4.5, 4.0, 3.5].map((rate) => {
                  const isSel = selectedRating === rate;
                  return (
                    <button
                      key={rate}
                      onClick={() => setSelectedRating(isSel ? null : rate)}
                      className={`text-[11.5px] font-bold px-3 py-1.5 rounded-full border flex items-center gap-1 transition-all ${
                        isSel 
                          ? 'bg-[#fbf2da] border-[#d9a826] text-[#c4781a]' 
                          : 'bg-white border-[#d8d6cc] text-[#41463f] hover:border-[#0b2f8c]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-[#d9a826] text-[#d9a826]" />
                      <span>{rate}+ Rating</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </aside>

        {/* COLUMN 2: Results List (5 cols / or 9 cols if map hidden) */}
        <main className="lg:col-span-5 flex flex-col gap-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-8 h-8 rounded-full border-4 border-[#0b2f8c] border-t-transparent animate-spin" />
              <p className="text-xs text-[#8b8f88]">Updating listing map...</p>
            </div>
          ) : sortedVendors.length === 0 ? (
            <div className="bg-white border border-[#ecebe4] rounded-2xl p-12 text-center flex flex-col items-center gap-4">
              <MapPin className="w-10 h-10 text-[#b4b2a9]" />
              <div>
                <h4 className="font-extrabold text-sm text-[#1c1f1d]">No Results Match Search</h4>
                <p className="text-xs text-[#8b8f88] mt-1 max-w-xs mx-auto">
                  Try clearing some filter metrics or looking for broader categories in Lalitpur or Kathmandu.
                </p>
              </div>
              <button 
                onClick={handleClearAllFilters}
                className="bg-[#0b2f8c] text-white text-xs font-bold rounded-xl px-5 py-2.5 mt-2 hover:bg-[#082567]"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className={`grid gap-5 ${isGridView ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-1' : 'grid-cols-1'}`}>
              {sortedVendors.map((vendor) => {
                const inCompare = compareList.some(item => item.id === vendor.id);
                const instCourses = courses.filter(c => c.vendor_profile_id === vendor.id);
                const minFee = instCourses.length > 0 ? Math.min(...instCourses.map(c => c.price)) : 8000;
                
                return (
                  <div 
                    key={vendor.id}
                    onClick={() => onNavigate('detail', { id: vendor.id, type: 'vendor' })}
                    className="bg-white border border-[#ecebe4] hover:border-[#0b2f8c] rounded-[15px] p-4 flex flex-col sm:flex-row gap-4.5 cursor-pointer transition-all hover:shadow-md group relative"
                  >
                    {/* Left: 140px square diagonal-stripe cover banner placeholder */}
                    <div className="w-full sm:w-[130px] h-32 rounded-xl overflow-hidden relative shrink-0">
                      <PlaceholderImage label="institute cover" />
                      
                      {/* Overlapping small initials avatar */}
                      <div className="absolute bottom-2 left-2 bg-[#0b2f8c] text-white text-[10px] font-extrabold px-2 py-1 rounded shadow-md border border-white">
                        {vendor.logo || 'BI'}
                      </div>
                    </div>

                    {/* Right: Content details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-1.5 mb-1.5">
                          <div>
                            <h3 className="font-extrabold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-tight mb-1 line-clamp-1">
                              {vendor.institute_name}
                            </h3>
                            <div className="flex items-center gap-1 text-[11px] text-[#5b605c]">
                              <MapPin className="w-3.5 h-3.5 text-[#8b8f88]" />
                              <span>{vendor.address?.split(',')[0] || 'Kathmandu'}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-0.5 bg-[#fbf2da] px-1.5 py-0.5 rounded text-[10px] font-bold text-[#c4781a] shrink-0">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>4.8</span>
                          </div>
                        </div>

                        <p className="text-[#5b605c] text-[11.5px] leading-relaxed line-clamp-2 mb-2">
                          {vendor.description}
                        </p>
                      </div>

                      {/* Mini features metadata */}
                      <div className="flex items-center justify-between border-t border-[#f0eee7] pt-2.5 mt-2">
                        <div className="text-[11px] text-[#5b605c]">
                          <span className="text-[#8b8f88] block text-[9.5px]">Fees starts at</span>
                          <span className="font-bold text-[#1c1f1d]">रू {minFee.toLocaleString()}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => handleAddToCompare(vendor, e)}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                              inCompare 
                                ? 'bg-[#0b2f8c] text-white border-[#0b2f8c]' 
                                : 'bg-white text-[#41463f] border-[#d8d6cc] hover:border-[#0b2f8c]'
                            }`}
                          >
                            {inCompare ? 'Compare Added' : '+ Compare'}
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* COLUMN 3: Map Panel (4 cols) - 440px sticky */}
        <section className="lg:col-span-4 sticky top-22 h-[600px] border border-[#ecebe4] rounded-[16px] overflow-hidden shadow-sm bg-[#fbfaf7] flex flex-col justify-between p-4 relative">
          
          {/* Interactive vector map visual overlay using beautiful modern SVG & design tokens */}
          <div className="absolute inset-0 z-0">
            {/* Elegant topographical grids */}
            <svg className="w-full h-full opacity-30 text-[#e1dfd6]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              {/* Rivers / Ringroads */}
              <path d="M-50 150 Q100 200 150 400 T400 650" fill="none" stroke="#e9edf9" strokeWidth="12" strokeLinecap="round" />
              <path d="M50 350 C180 320 280 400 500 350" fill="none" stroke="#ecebe4" strokeWidth="6" strokeLinecap="round" />
            </svg>

            {/* Dynamic Map Pins overlap */}
            {sortedVendors.map((vendor, index) => {
              // Distribute pseudo positions
              const latOff = (vendor.latitude ? (vendor.latitude - 27.67) : 0.01 * (index + 1)) * 5000 % 350 + 80;
              const lngOff = (vendor.longitude ? (vendor.longitude - 85.30) : 0.01 * (index + 2)) * 4500 % 280 + 40;
              
              return (
                <div 
                  key={vendor.id}
                  style={{ top: `${latOff}px`, left: `${lngOff}px` }}
                  className="absolute cursor-pointer transition-all hover:scale-110 z-10 group"
                  onClick={() => onNavigate('detail', { id: vendor.id, type: 'vendor' })}
                >
                  <div className="relative flex items-center justify-center">
                    {/* Ripple pulse circle */}
                    <span className="absolute inline-flex h-8 w-8 rounded-full bg-[#0b2f8c]/20 animate-ping" />
                    
                    {/* Primary Blue Location Marker */}
                    <div className="w-6 h-6 rounded-full bg-[#0b2f8c] border-2 border-white flex items-center justify-center text-white text-[9.5px] font-bold shadow-md">
                      {index + 1}
                    </div>

                    {/* Tooltip Card hover */}
                    <div className="absolute bottom-7 bg-white border border-[#0b2f8c] text-[#1c1f1d] px-2 py-1 rounded shadow-lg text-[9px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                      {vendor.institute_name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Map Controls */}
          <div className="relative z-10 flex items-start justify-between">
            <div className="bg-white/95 backdrop-blur-sm rounded-lg p-2.5 shadow-sm border border-[#ecebe4] max-w-[200px]">
              <span className="text-[10px] font-extrabold text-[#0b2f8c] uppercase block mb-0.5">Kathmandu Valley</span>
              <span className="text-[9px] text-[#8b8f88] leading-tight block">Simulating GPS coordinate mappings with active batch locations.</span>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <button className="w-8 h-8 rounded bg-white shadow-sm flex items-center justify-center font-bold text-sm hover:bg-[#f5f5f2] border-0">+</button>
              <button className="w-8 h-8 rounded bg-white shadow-sm flex items-center justify-center font-bold text-sm hover:bg-[#f5f5f2] border-0">-</button>
            </div>
          </div>

          {/* Footer Card overlay */}
          <div className="relative z-10 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-md border border-[#ecebe4] flex items-center gap-3.5 mt-auto">
            <Map className="w-5 h-5 text-[#0b2f8c]" />
            <div>
              <span className="text-[10px] font-bold text-[#1c1f1d] block">Interactive Map Mode</span>
              <span className="text-[9.5px] text-[#5b605c]">Showing {sortedVendors.length} active vocational centers.</span>
            </div>
          </div>

        </section>

      </div>

    </div>
  );
}
