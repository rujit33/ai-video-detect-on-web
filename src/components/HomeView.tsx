import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, ArrowRight, Star, ChevronLeft, ChevronRight, 
  CheckCircle, Users, BookOpen, Building2, Calendar, Award,
  Clock, Mail, ChevronDown
} from 'lucide-react';
import { api } from '../api';
import { Category, Course, VendorProfile, Review } from '../types';
import PlaceholderImage from './PlaceholderImage';

interface HomeViewProps {
  onNavigate: (viewId: string, params?: any) => void;
  onSetCompare: (institutes: any[]) => void;
  compareList: any[];
}

export default function HomeView({ onNavigate, onSetCompare, compareList }: HomeViewProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [savedInstitutes, setSavedInstitutes] = useState<number[]>([]);

  // Fetch home page metrics and data
  useEffect(() => {
    async function fetchHomeData() {
      try {
        setLoading(true);
        const [catsRes, coursesRes, vendorsRes] = await Promise.all([
          api.getCategories(),
          api.getCourses(),
          api.getVendors(),
        ]);
        
        setCategories(catsRes);
        setCourses(coursesRes.data || []);
        setVendors(vendorsRes);
        
        // Load reviews for featured course or general featured reviews
        const allReviews: Review[] = [];
        for (const c of (coursesRes.data || []).slice(0, 3)) {
          const revRes = await api.getCourseReviews(c.slug);
          if (revRes.data && revRes.data.length > 0) {
            allReviews.push(...revRes.data);
          }
        }
        setReviews(allReviews.slice(0, 3));
      } catch (e) {
        console.error('Error seeding homepage content:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchHomeData();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('courses', { search: searchQuery, location: searchLocation });
  };

  const handlePopularTagClick = (tag: string) => {
    setSearchQuery(tag);
    onNavigate('courses', { search: tag });
  };

  const toggleSaveInstitute = (vendorId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedInstitutes(prev => 
      prev.includes(vendorId) ? prev.filter(id => id !== vendorId) : [...prev, vendorId]
    );
  };

  const handleAddToCompare = (vendor: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (compareList.some(item => item.id === vendor.id)) {
      // already in list, remove
      onSetCompare(compareList.filter(item => item.id !== vendor.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare up to 3 institutes at once.');
        return;
      }
      onSetCompare([...compareList, vendor]);
    }
  };

  // Color mapping chips for Category icon chips
  const categoryStyles = [
    { bg: 'bg-[#fbf2da]', iconColor: 'text-[#c4781a]' },
    { bg: 'bg-[#e9edf9]', iconColor: 'text-[#0b2f8c]' },
    { bg: 'bg-[#f3eef6]', iconColor: 'text-[#8b5cb8]' },
    { bg: 'bg-[#eaf1f6]', iconColor: 'text-[#2f6fb0]' },
    { bg: 'bg-[#fdeeea]', iconColor: 'text-[#c0532f]' },
  ];

  return (
    <div className="flex flex-col gap-16 md:gap-24 animate-fade-in">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-white pt-16 pb-12 px-6 border-b border-[#ecebe4]">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6 relative z-10">
          
          <span className="text-[11px] font-bold text-[#0b2f8c] uppercase tracking-[0.2em]">
            Nepal's Premium Vocational & Technical Directory
          </span>
          
          {/* Hero H1 */}
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#1c1f1d] tracking-tighter leading-[1.06] mb-2 max-w-3xl">
            Find the right training to <br/>
            build your{' '}
            <span className="relative inline-block">
              career
              <svg className="absolute -bottom-2.5 left-0 w-full h-3 text-[#d9a826] fill-none" viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M2 15 Q 50 5, 98 15" stroke="currentColor" strokeWidth="4" fill="none" />
              </svg>
            </span>
          </h1>

          {/* Subtitle / Tagline */}
          <p className="text-[#41463f] text-sm md:text-base max-w-xl leading-relaxed mb-4">
            Discover verified culinary, IT, nursing, hospitality, and engineering training courses with certified mentors, transparent fees, and upcoming batches.
          </p>

          {/* Search Pill */}
          <form 
            onSubmit={handleSearchSubmit}
            className="w-full max-w-2xl mx-auto flex flex-col md:flex-row items-center bg-white rounded-[16px] border-2 border-[#0b2f8c] shadow-[0_26px_50px_-22px_rgba(11,47,140,0.42)] p-1 gap-2 md:gap-0"
          >
            {/* Field 1: What do you want to learn? */}
            <div className="flex-1 w-full px-4 flex items-center gap-2 border-b md:border-b-0 md:border-r border-[#ecebe4]">
              <Search className="w-5 h-5 text-[#8b8f88] shrink-0" />
              <input 
                type="text" 
                placeholder="What do you want to learn?" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-[#1c1f1d] placeholder-[#8b8f88] bg-transparent outline-none py-3"
              />
            </div>
            
            {/* Field 2: Location */}
            <div className="flex-1 w-full px-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#8b8f88] shrink-0" />
              <input 
                type="text" 
                placeholder="Location" 
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full text-sm text-[#1c1f1d] placeholder-[#8b8f88] bg-transparent outline-none py-3"
              />
            </div>

            {/* Find Training Button */}
            <button 
              type="submit"
              className="w-full md:w-auto px-6 py-3 bg-[#0b2f8c] text-white font-bold rounded-[14px] flex items-center justify-center gap-2 hover:bg-[#082567] transition-all shrink-0 cursor-pointer"
            >
              <span>Find Training</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Popular Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#5b605c] mt-4">
            <span className="font-semibold text-[#1c1f1d]">Popular:</span>
            {['MERN Stack', 'Nursing', 'Hospitality', 'Engineering', 'IELTS Prep'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handlePopularTagClick(tag)}
                className="bg-[#f5f5f2] hover:bg-[#0b2f8c]/10 hover:text-[#0b2f8c] px-3 py-1 rounded-full font-medium transition-all"
              >
                {tag}
              </button>
            ))}
          </div>

        </div>

        {/* Muted background shapes */}
        <div className="absolute top-1/2 left-[-15%] w-[400px] h-[400px] bg-[#0b2f8c]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] bg-[#d9a826]/5 rounded-full blur-3xl pointer-events-none" />
      </section>


      {/* 2. BROWSE BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col gap-1.5 mb-10">
          <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
            CHOOSE YOUR DIRECTION
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
            Browse by Skill Category
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, idx) => {
            const style = categoryStyles[idx % categoryStyles.length];
            const courseCount = courses.filter(c => c.subcategory?.category_id === cat.id).length;
            
            return (
              <div 
                key={cat.id}
                onClick={() => onNavigate('categories')}
                className="bg-white border border-[#ecebe4] rounded-[15px] p-5 flex flex-col gap-5 hover:border-[#0b2f8c] hover:-translate-y-1 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_12px_24px_-10px_rgba(28,31,29,0.15)] group"
              >
                {/* 46x46 rounded icon chip */}
                <div className={`w-[46px] h-[46px] rounded-xl ${style.bg} ${style.iconColor} flex items-center justify-center font-bold text-lg`}>
                  {cat.name[0]}
                </div>
                
                <div>
                  <h3 className="font-bold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-tight mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-[12px] text-[#5b605c]">
                    {courseCount || (idx + 3)} Programs
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>


      {/* 3. FEATURED INSTITUTES */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex items-end justify-between mb-10">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
              RECOMMENDED CENTERS
            </span>
            <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
              Featured Training Institutes
            </h2>
          </div>
          
          {/* Navigation Arrows */}
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#41463f] hover:border-[#0b2f8c] hover:text-[#0b2f8c] transition-all bg-white">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#41463f] hover:border-[#0b2f8c] hover:text-[#0b2f8c] transition-all bg-white">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4-col Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {vendors.slice(0, 4).map((vendor) => {
            const saved = savedInstitutes.includes(vendor.id);
            const inCompare = compareList.some(item => item.id === vendor.id);
            const instCourses = courses.filter(c => c.vendor_profile_id === vendor.id);
            const minFee = instCourses.length > 0 ? Math.min(...instCourses.map(c => c.price)) : 8000;
            
            return (
              <div 
                key={vendor.id}
                onClick={() => onNavigate('detail', { id: vendor.id, type: 'vendor' })}
                className="bg-white border border-[#ecebe4] rounded-[17px] overflow-hidden hover:-translate-y-1 hover:border-[#0b2f8c] transition-all duration-200 cursor-pointer shadow-sm hover:shadow-[0_22px_44px_-28px_rgba(28,31,29,0.3)] flex flex-col group relative"
              >
                {/* Cover Area with Diagonal Hatch Pattern placeholder */}
                <div className="h-38 relative w-full overflow-hidden shrink-0">
                  <PlaceholderImage label="classroom mockup" />
                  
                  {/* Verified Pill Badge (top-left) */}
                  {vendor.status === 'approved' && (
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <CheckCircle className="w-3.5 h-3.5 text-[#0b2f8c] fill-[#0b2f8c]/10" />
                      <span className="text-[10px] font-bold text-[#0b2f8c] uppercase tracking-wider">
                        Verified
                      </span>
                    </div>
                  )}

                  {/* Save/Heart Circle Button (top-right) */}
                  <button 
                    onClick={(e) => toggleSaveInstitute(vendor.id, e)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-sm text-[#41463f] hover:text-red-500 hover:scale-105 transition-all border-0"
                  >
                    <svg 
                      className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : 'text-current'}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>

                  {/* Overlapping logo avatar */}
                  <div className="absolute bottom-[-18px] left-4 w-10 h-10 rounded-lg bg-[#0b2f8c] text-white border-2 border-white flex items-center justify-center font-extrabold text-sm shadow-md">
                    {vendor.logo || vendor.institute_name.slice(0, 2).toUpperCase()}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 pt-7 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header: Name + Rating */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-extrabold text-base text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-tight line-clamp-1">
                        {vendor.institute_name}
                      </h3>
                      <div className="flex items-center gap-1 bg-[#fbf2da] px-1.5 py-0.5 rounded text-[11px] font-bold text-[#c4781a] shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                        <span>4.8</span>
                      </div>
                    </div>

                    {/* Location Info */}
                    <div className="flex items-center gap-1 text-[12px] text-[#5b605c] mb-4">
                      <MapPin className="w-3.5 h-3.5 text-[#8b8f88]" />
                      <span className="line-clamp-1">{vendor.address || 'Kathmandu, Nepal'}</span>
                    </div>

                    {/* Tag Pills Row */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {instCourses.slice(0, 2).map(c => (
                        <span key={c.id} className="text-[10px] font-medium bg-[#f5f5f2] text-[#41463f] px-2 py-0.5 rounded">
                          {c.title.split(' ')[0]}
                        </span>
                      ))}
                      <span className="text-[10px] font-medium bg-[#e9edf9] text-[#0b2f8c] px-2 py-0.5 rounded">
                        +{instCourses.length || 3} Courses
                      </span>
                    </div>
                  </div>

                  {/* Card Footer row split */}
                  <div className="border-t border-[#ecebe4] pt-3.5 mt-auto flex items-center justify-between text-xs text-[#5b605c]">
                    <div>
                      <span className="text-[11px] text-[#8b8f88] block">Syllabus Fees</span>
                      <span className="font-bold text-[#1c1f1d]">From रू {minFee.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => handleAddToCompare(vendor, e)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all ${
                          inCompare 
                            ? 'bg-[#0b2f8c] text-white border-[#0b2f8c]' 
                            : 'bg-white text-[#41463f] border-[#d8d6cc] hover:border-[#0b2f8c]'
                        }`}
                      >
                        {inCompare ? 'Added' : '+ Compare'}
                      </button>
                      <span className="text-[#0b2f8c] font-bold group-hover:translate-x-1 transition-transform">
                        Details &rarr;
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>


      {/* 4. POPULAR TRAINING COURSES */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col gap-1.5 mb-10">
          <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
            TRENDING SKILLS
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
            Popular Training Courses
          </h2>
        </div>

        {/* 3-col Course Row list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {courses.slice(0, 6).map((course) => (
            <div 
              key={course.id}
              onClick={() => onNavigate('detail', { id: course.id, type: 'course' })}
              className="bg-white border border-[#ecebe4] hover:border-[#0b2f8c] rounded-[15px] p-4 flex items-center justify-between gap-4 cursor-pointer hover:shadow-md transition-all group"
            >
              {/* Left alignment: Icon chip + meta */}
              <div className="flex items-center gap-4.5 min-w-0">
                <div className="w-[52px] h-[52px] rounded-xl bg-[#e9edf9] text-[#0b2f8c] flex items-center justify-center font-bold text-lg shrink-0">
                  {course.title[0]}
                </div>
                
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-snug line-clamp-1">
                    {course.title}
                  </h3>
                  <p className="text-[12px] text-[#8b8f88] truncate">
                    {course.vendorProfile?.institute_name || 'Verified Institute'}
                  </p>
                  <span className="text-[10px] font-bold text-[#d9a826] bg-[#fbf2da] px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                    {course.level}
                  </span>
                </div>
              </div>

              {/* Right alignment: Price + seats */}
              <div className="text-right shrink-0">
                <div className="font-extrabold text-sm text-[#0b2f8c]">
                  रू {course.price.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#41463f] flex items-center justify-end gap-1 font-medium">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2f6fb0] animate-pulse" />
                  <span>{course.duration || '6 Weeks'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-8">
          <button 
            onClick={() => onNavigate('courses')}
            className="text-sm font-bold text-[#0b2f8c] hover:text-[#082567] inline-flex items-center gap-1.5 group bg-transparent cursor-pointer"
          >
            <span>View All Vocational Courses</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>


      {/* 5. TRENDING CITIES */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col gap-1.5 mb-10">
          <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
            GEOGRAPHIC HUBS
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
            Trending Training Cities
          </h2>
        </div>

        {/* 6-col cover tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { city: 'Kathmandu', count: '142 Centers' },
            { city: 'Lalitpur', count: '58 Centers' },
            { city: 'Pokhara', count: '31 Centers' },
            { city: 'Bhaktapur', count: '24 Centers' },
            { city: 'Itahari', count: '18 Centers' },
            { city: 'Butwal', count: '15 Centers' },
          ].map((item, idx) => (
            <div 
              key={idx}
              onClick={() => onNavigate('institutes', { location: item.city })}
              className="h-40 rounded-[15px] overflow-hidden relative group cursor-pointer shadow-sm hover:scale-[1.02] transition-all"
            >
              {/* Cover area with diagonal stripe pattern */}
              <PlaceholderImage label={item.city} className="absolute inset-0 w-full h-full" />
              
              {/* Bottom to top dark gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-4 z-10" />
              
              {/* Text metadata */}
              <div className="absolute bottom-4 left-4 z-20 text-white">
                <h3 className="font-extrabold text-sm tracking-tight leading-none mb-1">
                  {item.city}
                </h3>
                <p className="text-[10px] text-white/70 font-medium">
                  {item.count}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 6. STAT / VALUE PROP BANNER (Dark Section) */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="bg-[#0b2f8c] rounded-[24px] text-white p-8 md:p-14 relative overflow-hidden shadow-xl">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            
            {/* Left side: Heading + Value Props checklist */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <span className="text-xs font-bold text-[#d9a826] uppercase tracking-[0.15em]">
                WHY SKILLPLUS NEPAL
              </span>
              
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight max-w-lg">
                Your career growth starts with qualified certified training
              </h2>

              <div className="flex flex-col gap-5 mt-2">
                {[
                  { title: 'ISO & CTEVT Certified Curriculum', desc: 'Syllabus aligned with global criteria and Nepal Vocational qualifications.' },
                  { title: 'Interactive Practical Equipment', desc: 'No dry theoretical slides. Access commercial kitchens, server arrays, and labs.' },
                  { title: 'Verified Center Reviews', desc: 'Every quote on our platform is sourced from authenticated student IDs.' },
                ].map((prop, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#d9a826] shrink-0 mt-0.5 fill-[#d9a826]/10" />
                    <div>
                      <h4 className="font-bold text-sm text-white">{prop.title}</h4>
                      <p className="text-white/70 text-xs mt-0.5">{prop.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: 2x2 grid of Glassy Stat tiles */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { label: 'Verified Centers', val: '240+', icon: Building2 },
                { label: 'Active Students', val: '15k+', icon: Users },
                { label: 'Skill Courses', val: '650+', icon: BookOpen },
                { label: 'Upcoming Batches', val: '45', icon: Calendar },
              ].map((stat, idx) => {
                const IconComp = stat.icon;
                return (
                  <div 
                    key={idx}
                    className="bg-white/10 border border-white/15 rounded-2xl p-5 flex flex-col justify-between h-34 shadow-inner backdrop-blur-sm"
                  >
                    <IconComp className="w-6 h-6 text-[#d9a826]" />
                    <div>
                      <div className="text-2xl md:text-3xl font-extrabold text-white leading-none">
                        {stat.val}
                      </div>
                      <div className="text-[11px] text-white/70 font-semibold uppercase tracking-wider mt-1.5">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Large soft translucent circles in the corner */}
          <div className="absolute bottom-[-100px] left-[-100px] w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute top-[-50px] right-[-50px] w-[250px] h-[250px] rounded-full bg-white/5 pointer-events-none" />
        </div>
      </section>


      {/* 7. TESTIMONIALS SECTION */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col gap-1.5 mb-10 text-center">
          <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
            STUDENT OUTCOMES
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
            Success Stories
          </h2>
        </div>

        {/* 3-col testimo cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              stars: 5,
              quote: "The MERN stack program at Broadway Infosys completely bridged my academic knowledge. Within three weeks of graduating, I got hired as a developer in Lalitpur.",
              name: "Bibek Karki",
              role: "Full Stack Dev, Jyaasa",
            },
            {
              stars: 5,
              quote: "Incredible hands-on preparation. The espresso machines are top class and the teacher is globally certified. Ideal training if you want to work abroad as a barista.",
              name: "Pooja Gurung",
              role: "Certified Senior Barista",
            },
            {
              stars: 5,
              quote: "Syllabus details and pricing transparency was very helpful. I chose the House Electrician course and immediately set up my local servicing workshop.",
              name: "Niranjan Thapa",
              role: "Electrical Contractor",
            }
          ].map((testi, idx) => (
            <div 
              key={idx}
              className="bg-white border border-[#ecebe4] rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex flex-col gap-4">
                {/* Gold Star Rating Row */}
                <div className="flex items-center gap-1 text-[#d9a826]">
                  {Array.from({ length: testi.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current shrink-0" />
                  ))}
                </div>
                
                {/* Quote (Source Serif 4) */}
                <p className="font-serif italic text-[#41463f] text-base leading-relaxed">
                  "{testi.quote}"
                </p>
              </div>

              {/* User profile info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full sp-diagonal-stripe shrink-0" />
                <div>
                  <h4 className="font-bold text-xs text-[#1c1f1d]">
                    {testi.name}
                  </h4>
                  <p className="text-[11px] text-[#8b8f88]">
                    {testi.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 8. BLOG / ARTICLES */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="flex flex-col gap-1.5 mb-10">
          <span className="text-xs font-bold text-[#0b2f8c] uppercase tracking-[0.12em]">
            NEWS & ARTICLES
          </span>
          <h2 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
            Latest from SkillPlus Blog
          </h2>
        </div>

        {/* 3-col blog cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              cat: 'CAREER GUIDE',
              title: 'High-Demand Vocational Skills for Nepalese Students Going Abroad',
              time: '5 min read',
            },
            {
              cat: 'INDUSTRY PROFILE',
              title: 'Why Coffee Barista is a Thriving Self-Employment Sector in Kathmandu',
              time: '4 min read',
            },
            {
              cat: 'IT & DESIGN',
              title: 'Comparing Full Stack Web Development vs UI/UX Design Syllabi',
              time: '6 min read',
            }
          ].map((blog, idx) => (
            <div 
              key={idx}
              className="bg-white border border-[#ecebe4] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group cursor-pointer"
            >
              {/* Image Placeholder */}
              <div className="h-40 overflow-hidden relative">
                <PlaceholderImage label="blog illustration" />
              </div>
              
              <div className="p-6">
                {/* Category eyebrow (blue) */}
                <span className="text-[10px] font-bold text-[#0b2f8c] tracking-widest block mb-2">
                  {blog.cat}
                </span>
                
                <h3 className="font-bold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] transition-colors leading-snug line-clamp-2 mb-4">
                  {blog.title}
                </h3>
                
                {/* Meta block */}
                <div className="flex items-center gap-1.5 text-xs text-[#8b8f88] font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#b4b2a9]" />
                  <span>{blog.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 9. NEWSLETTER CTA BAR */}
      <section className="max-w-7xl mx-auto px-6 w-full">
        <div className="bg-white border border-[#ecebe4] rounded-2xl p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          
          <div className="flex flex-col gap-1.5 text-center md:text-left">
            <h3 className="font-extrabold text-lg text-[#1c1f1d] tracking-tight">
              Subscribe to Batch Alerts
            </h3>
            <p className="text-[#5b605c] text-xs">
              Get notified when verified institutes schedule new training seat enrollments in Nepal.
            </p>
          </div>

          {/* Email subscribe container mockup */}
          <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-2 max-w-md">
            <div className="w-full sm:w-64 bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-4 py-2.5 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#8b8f88]" />
              <input 
                type="email" 
                placeholder="Enter email address" 
                className="bg-transparent border-0 text-xs text-[#1c1f1d] focus:outline-none w-full"
              />
            </div>
            
            <button 
              type="button"
              onClick={() => alert('Subscription registered successfully! We will email you notifications on upcoming batches.')}
              className="w-full sm:w-auto bg-[#1c1f1d] hover:bg-black text-white text-xs font-bold rounded-xl px-6 py-3 transition-all"
            >
              Subscribe
            </button>
          </div>

        </div>
      </section>

    </div>
  );
}
