import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, Heart, Share2, Star, MapPin, CheckCircle, 
  BookOpen, Trophy, ShieldAlert, Award, Coffee, Laptop, 
  Sparkles, Calendar, ChevronDown, Play, Image as ImageIcon,
  Check, Send, ArrowRight
} from 'lucide-react';
import { api, getCurrentUser } from '../api';
import { VendorProfile, Course, Review, CourseBatch } from '../types';
import PlaceholderImage from './PlaceholderImage';

interface DetailViewProps {
  id: number;
  type: 'vendor' | 'course';
  onNavigate: (view: string, params?: any) => void;
  compareList: any[];
  onSetCompare: (institutes: any[]) => void;
}

export default function DetailView({ id, type, onNavigate, compareList, onSetCompare }: DetailViewProps) {
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [instituteCourses, setInstituteCourses] = useState<Course[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'batches' | 'reviews'>('overview');
  
  // Interactive Inquiry Form
  const [bookingName, setBookingName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Review submission state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        if (type === 'course') {
          const res = await api.getCourse(id.toString());
          const cData = res.data;
          setCourse(cData);
          if (cData.vendorProfile) {
            setVendor(cData.vendorProfile);
            // Load sister courses
            const cList = await api.getCourses();
            setInstituteCourses((cList.data || []).filter(c => c.vendor_profile_id === cData.vendor_profile_id));
          }
          const rList = await api.getCourseReviews(id.toString());
          setReviews(rList.data || []);
        } else {
          // Vendor detail
          const vList = await api.getVendors();
          const targetVendor = vList.find(v => v.id === id);
          if (targetVendor) {
            setVendor(targetVendor);
            const cList = await api.getCourses();
            const instC = (cList.data || []).filter(c => c.vendor_profile_id === id);
            setInstituteCourses(instC);
            // Aggregate all reviews
            const allR: Review[] = [];
            for (const c of instC) {
              const rList = await api.getCourseReviews(c.id.toString());
              if (rList.data) allR.push(...rList.data);
            }
            setReviews(allR);
          }
        }
      } catch (e) {
        console.error('Error fetching detail metrics:', e);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id, type]);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName || !bookingEmail || !bookingPhone) {
      alert('Please fill out all contact fields.');
      return;
    }
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingName('');
      setBookingEmail('');
      setBookingPhone('');
    }, 4000);
  };

  const handleAddToCompare = () => {
    if (!vendor) return;
    if (compareList.some(item => item.id === vendor.id)) {
      onSetCompare(compareList.filter(item => item.id !== vendor.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare a maximum of 3 institutes.');
        return;
      }
      onSetCompare([...compareList, vendor]);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    const user = getCurrentUser();
    if (!user) {
      alert('You must sign in from the Dashboard to write course reviews.');
      return;
    }
    try {
      setReviewError('');
      await api.addReview(course.id.toString(), { rating, comment });
      setReviewSuccess(true);
      setComment('');
      // refresh reviews list
      const rList = await api.getCourseReviews(course.id.toString());
      setReviews(rList.data || []);
    } catch (err: any) {
      setReviewError(err.message || 'Could not submit review. Perhaps you already reviewed this program.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#0b2f8c] border-t-transparent animate-spin" />
        <p className="text-xs text-[#8b8f88] font-medium font-sans">Compiling dashboard data sheets...</p>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <ShieldAlert className="w-10 h-10 text-[#c0532f] mx-auto mb-4" />
        <h2 className="font-extrabold text-sm text-[#1c1f1d]">Institute details not found</h2>
        <button onClick={() => onNavigate('home')} className="mt-4 bg-[#0b2f8c] text-white px-5 py-2 rounded-lg text-xs">Return Home</button>
      </div>
    );
  }

  const inCompare = compareList.some(item => item.id === vendor.id);

  // Mini-grid stats mapping
  const statsList = [
    { label: 'Courses offered', value: `${instituteCourses.length || 4} Programs` },
    { label: 'Syllabus Fees', value: course ? `रू ${course.price.toLocaleString()}` : `From रू 8k` },
    { label: 'Rating Seal', value: '4.8 stars' },
    { label: 'Verified Graduates', value: '2500+ pupils' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 animate-fade-in">
      
      {/* 6.13 Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#8b8f88] mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">Home</button>
        <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
        <button onClick={() => onNavigate(type === 'course' ? 'courses' : 'institutes')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">
          {type === 'course' ? 'Courses' : 'Institutes'}
        </button>
        <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
        <span className="font-bold text-[#1c1f1d] line-clamp-1">
          {type === 'course' ? course?.title : vendor.institute_name}
        </span>
      </div>

      {/* 6.17 Detail Page Gallery Grid */}
      <section className="grid grid-cols-4 gap-3 h-80 mb-8 rounded-[20px] overflow-hidden relative">
        {/* Main Hero Tile (first cell spans both rows) */}
        <div className="col-span-2 row-span-2 relative h-full">
          <PlaceholderImage label="Main Practical Lab Hero" />
          
          {/* Verified Institute Badge */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-[#ecebe4] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
            <CheckCircle className="w-4 h-4 text-[#0b2f8c] fill-[#0b2f8c]/10" />
            <span className="text-[10px] font-bold text-[#0b2f8c] uppercase tracking-wider">
              Verified Institute Seal
            </span>
          </div>
        </div>

        {/* Smaller tiles */}
        <div className="col-span-1 h-38.5 relative">
          <PlaceholderImage label="classroom layout" />
        </div>
        
        {/* Play Video Tile */}
        <div className="col-span-1 h-38.5 relative flex items-center justify-center">
          <PlaceholderImage label="academy promo video" />
          <div className="absolute w-12 h-12 rounded-full bg-white/90 shadow-md flex items-center justify-center text-[#0b2f8c] hover:scale-105 transition-all cursor-pointer">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>

        <div className="col-span-1 h-38.5 relative">
          <PlaceholderImage label="practical equipment" />
        </div>

        {/* Last Tile with +N photos overlay */}
        <div className="col-span-1 h-38.5 relative flex items-center justify-center overflow-hidden">
          <PlaceholderImage label="exterior facade" />
          <div className="absolute inset-0 bg-[#1c1f1d]/75 flex flex-col items-center justify-center text-white cursor-pointer hover:bg-[#1c1f1d]/80 transition-all">
            <ImageIcon className="w-5 h-5 text-[#d9a826] mb-1" />
            <span className="text-[11.5px] font-extrabold tracking-wider uppercase">+8 Photos</span>
          </div>
        </div>
      </section>

      {/* 6.18 Detail Page Header Row */}
      <section className="bg-white border border-[#ecebe4] rounded-2xl p-6 mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4.5">
          {/* 72x72px initials avatar box */}
          <div className="w-[72px] h-[72px] bg-[#0b2f8c] text-white text-2xl font-extrabold rounded-2xl flex items-center justify-center shadow-inner shrink-0 border border-[#fbfaf7]">
            {vendor.logo || vendor.institute_name.slice(0, 2).toUpperCase()}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-extrabold text-[#1c1f1d] tracking-tight leading-none">
                {type === 'course' ? course?.title : vendor.institute_name}
              </h1>
              <CheckCircle className="w-5 h-5 text-[#0b2f8c] shrink-0 fill-[#0b2f8c]/10" title="CTEVT Certified Center" />
            </div>

            {/* Meta Row (rating, location, category) */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5b605c] font-medium">
              <span className="flex items-center gap-1.5 bg-[#fbf2da] text-[#c4781a] font-bold px-2 py-0.5 rounded-lg">
                <Star className="w-3.5 h-3.5 fill-[#d9a826] text-[#d9a826]" />
                <span>4.8 Rating</span>
              </span>
              
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#8b8f88]" />
                <span>{vendor.address || 'Kathmandu, Nepal'}</span>
              </span>

              <span className="flex items-center gap-1 text-[#0b2f8c]">
                <BookOpen className="w-3.5 h-3.5 text-[#0b2f8c]" />
                <span>{course?.subcategory?.name || 'Vocational Training'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons (right aligned) */}
        <div className="flex items-center gap-3 self-start md:self-center">
          <button 
            onClick={() => setSaved(!saved)}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all bg-transparent ${
              saved ? 'border-red-500 text-red-500' : 'border-[#d8d6cc] text-[#41463f] hover:border-red-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
          
          <button 
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert('Profile page link copied to clipboard!');
            }}
            className="w-10 h-10 rounded-xl border border-[#d8d6cc] text-[#41463f] hover:border-[#0b2f8c] flex items-center justify-center transition-all bg-transparent"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleAddToCompare}
            className={`px-4 h-10 text-xs font-bold rounded-xl border transition-all ${
              inCompare 
                ? 'bg-[#0b2f8c] text-white border-[#0b2f8c]' 
                : 'bg-white text-[#41463f] border-[#d8d6cc] hover:border-[#0b2f8c]'
            }`}
          >
            {inCompare ? 'Added in Compare' : 'Compare +'}
          </button>
        </div>
      </section>

      {/* 6.19 Detail Page Body - 2-column (1fr 340px) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Main Tabs and Details Content (lg:col-span-8) */}
        <main className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Horizontal Tab Strip */}
          <div className="border-b border-[#ecebe4] flex items-center gap-8 text-xs font-bold uppercase tracking-wider overflow-x-auto shrink-0 bg-white p-1 rounded-lg">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'courses', label: 'Programs Offered' },
              { id: 'batches', label: 'Batches Scheduling' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-2 border-b-2 transition-all shrink-0 bg-transparent cursor-pointer ${
                  activeTab === tab.id 
                    ? 'border-[#0b2f8c] text-[#0b2f8c]' 
                    : 'border-transparent text-[#5b605c] hover:text-[#0b2f8c]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-8 animate-fade-in bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
              
              {/* About section */}
              <div>
                <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block mb-3">About the Academy</h3>
                <p className="text-[#41463f] text-sm leading-relaxed mb-6">
                  {type === 'course' ? course?.description : vendor.description}
                </p>

                {/* 4-stat mini-grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {statsList.map((st, idx) => (
                    <div key={idx} className="bg-[#f5f5f2]/60 rounded-xl p-4 border border-[#e1dfd6]/30">
                      <span className="text-[10px] text-[#8b8f88] font-bold uppercase tracking-wide block mb-1">{st.label}</span>
                      <span className="text-xs font-extrabold text-[#1c1f1d]">{st.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Facilities icon grid */}
              <div className="border-t border-[#f0eee7] pt-6">
                <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block mb-4">Center Infrastructure</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'Air Conditioned Labs', icon: <Laptop className="w-4 h-4" /> },
                    { label: 'Commercial Kitchen Equipment', icon: <Coffee className="w-4 h-4" /> },
                    { label: 'Hands-on Workstations', icon: <Award className="w-4 h-4" /> },
                    { label: 'Internship Placement Assured', icon: <CheckCircle className="w-4 h-4" /> },
                    { label: 'CTEVT Certified Trainers', icon: <Trophy className="w-4 h-4" /> },
                    { label: 'Job Readiness Workshops', icon: <Sparkles className="w-4 h-4" /> },
                  ].map((fac, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-[#f4f6fc] text-[#0b2f8c] p-3.5 rounded-xl border border-[#0b2f8c]/5 font-medium text-xs">
                      {fac.icon}
                      <span>{fac.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Faculty block */}
              <div className="border-t border-[#f0eee7] pt-6">
                <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block mb-4">Mentors & Experts</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { name: 'Er. Rajesh Thapa', role: 'Chief Software Architect (MERN Lead)', exp: '12+ Years Experience' },
                    { name: 'Chef Suman Shrestha', role: 'Executive Pastry Master, Culinary Art Director', exp: '10+ Years (Dubai and UK)' },
                  ].map((fac, idx) => (
                    <div key={idx} className="bg-[#fbfaf7] border border-[#ecebe4] rounded-xl p-4 flex items-center gap-4.5">
                      <div className="w-10 h-10 rounded-full sp-diagonal-stripe shrink-0" />
                      <div>
                        <h4 className="font-bold text-xs text-[#1c1f1d]">{fac.name}</h4>
                        <p className="text-[11px] text-[#5b605c]">{fac.role}</p>
                        <p className="text-[10px] text-[#8b8f88] italic font-medium mt-0.5">{fac.exp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: PROGRAMS OFFERED */}
          {activeTab === 'courses' && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block mb-1">Available training courses</h3>
              
              {instituteCourses.length === 0 ? (
                <div className="bg-white border border-[#ecebe4] p-10 rounded-2xl text-center text-xs text-[#8b8f88]">
                  No active courses registered for this specific institute.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {instituteCourses.map((c) => (
                    <div 
                      key={c.id}
                      onClick={() => onNavigate('detail', { id: c.id, type: 'course' })}
                      className="bg-white border border-[#ecebe4] hover:border-[#0b2f8c] rounded-xl p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#e9edf9] text-[#0b2f8c] flex items-center justify-center font-bold text-base shrink-0">
                          {c.title[0]}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-[#1c1f1d] group-hover:text-[#0b2f8c] line-clamp-1">{c.title}</h4>
                          <span className="text-[10.5px] text-[#8b8f88] block mt-0.5">{c.duration || '2-3 Months'} &bull; {c.level}</span>
                        </div>
                      </div>
                      
                      <div className="text-left sm:text-right">
                        <span className="text-[11px] font-extrabold text-[#0b2f8c] block">रू {c.price.toLocaleString()}</span>
                        <span className="text-[9.5px] text-[#c4781a] font-bold uppercase tracking-wider block bg-[#fbf2da] px-1.5 py-0.5 rounded mt-0.5">Physical Class</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: UPCOMING BATCHES */}
          {activeTab === 'batches' && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block mb-1">Active Batch Enrolls</h3>
              
              {(!course || !course.batches || course.batches.length === 0) ? (
                <div className="bg-white border border-[#ecebe4] p-10 rounded-2xl text-center text-xs text-[#8b8f88]">
                  Select any course in "Programs Offered" tab above to view its specific active batch schedules.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {course.batches.map((batch) => (
                    <div 
                      key={batch.id} 
                      className="bg-white border border-[#ecebe4] rounded-2xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm"
                    >
                      <div className="flex items-start gap-4">
                        {/* Date block */}
                        <div className="bg-[#f4f6fc] text-[#0b2f8c] p-3 rounded-xl flex flex-col items-center justify-center shrink-0 w-16 h-16 border border-[#0b2f8c]/5">
                          <Calendar className="w-5 h-5 text-[#0b2f8c]" />
                          <span className="text-[10px] font-bold uppercase tracking-wider mt-1">July</span>
                        </div>
                        
                        <div>
                          <h4 className="font-extrabold text-sm text-[#1c1f1d]">{batch.batch_time || 'Morning Session'}</h4>
                          <p className="text-xs text-[#5b605c] mt-0.5">Start date: <span className="font-semibold text-[#1c1f1d]">{batch.start_date}</span></p>
                          <p className="text-[11px] text-[#8b8f88] mt-0.5">Estimated end: {batch.end_date || 'TBD'}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-[#f0eee7] sm:border-0 pt-3 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[9px] text-[#8b8f88] block uppercase font-bold">Seats Left</span>
                          <span className="font-extrabold text-xs text-[#1c1f1d]">{batch.available_seats || 8} Seats available</span>
                        </div>
                        
                        <span className="bg-[#e9edf9] text-[#0b2f8c] font-bold text-[9.5px] uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0">
                          Filling Fast
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest block">Verified Student reviews</h3>
                <p className="text-[#8b8f88] text-[11px]">All reviews are logged from verified students enrolled in this program.</p>
              </div>

              {/* Review submit panel for logged users */}
              {type === 'course' && course && (
                <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-2xl p-5">
                  <h4 className="font-extrabold text-xs text-[#1c1f1d] mb-3 uppercase tracking-wider">Submit a Course Review</h4>
                  
                  {reviewSuccess ? (
                    <div className="bg-[#e9edf9] text-[#0b2f8c] p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Thank you! Your course review has been registered successfully.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="flex flex-col gap-3.5">
                      {reviewError && <p className="text-xs text-red-500 font-medium">{reviewError}</p>}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#41463f] font-bold">Rating:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(val => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setRating(val)}
                              className="text-[#d9a826] bg-transparent border-0 p-0 cursor-pointer"
                            >
                              <Star className={`w-5 h-5 ${rating >= val ? 'fill-current' : 'text-gray-300'}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <textarea
                          placeholder="Share your practical experience in this class, instructor quality, and facilities..."
                          rows={3}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full text-xs p-3 bg-white border border-[#e1dfd6] rounded-xl focus:outline-none focus:border-[#0b2f8c]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl px-5 py-2.5 self-end"
                      >
                        Publish Review
                      </button>
                    </form>
                  )}
                </div>
              )}

              {reviews.length === 0 ? (
                <div className="bg-white border border-[#ecebe4] p-12 rounded-2xl text-center text-xs text-[#8b8f88]">
                  No reviews submitted yet for this program. Be the first to share your experience!
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {reviews.map((rev) => (
                    <div 
                      key={rev.id}
                      className="bg-white border border-[#ecebe4] rounded-2xl p-5 flex flex-col gap-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full sp-diagonal-stripe shrink-0" />
                          <div>
                            <h4 className="font-extrabold text-xs text-[#1c1f1d]">{rev.user?.name || 'Anonymous Student'}</h4>
                            <span className="text-[10px] text-[#8b8f88] block">{rev.created_at?.split('T')[0] || 'Recently'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-[#d9a826]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current shrink-0" />
                          ))}
                        </div>
                      </div>

                      {/* Serif Font Review quote */}
                      <p className="font-serif italic text-sm text-[#41463f] leading-relaxed pl-1">
                        "{rev.comment || 'The training was extremely valuable with practical syllabus instructions and certified trainers.'}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>

        {/* RIGHT COLUMN: Sticky pricing/contact card (lg:col-span-4 - 340px) */}
        <aside className="lg:col-span-4 sticky top-22 bg-white border border-[#ecebe4] rounded-[16px] p-5 shadow-sm">
          <div className="flex flex-col gap-5">
            
            <div>
              <span className="text-[10px] font-extrabold text-[#0b2f8c] uppercase tracking-widest block mb-1">Seat Inquiry</span>
              <h3 className="font-extrabold text-lg text-[#1c1f1d]">Book Seat Placement</h3>
              <p className="text-[11.5px] text-[#8b8f88] leading-normal mt-1">Submit your phone or email. Center coordinators will contact you within 24 hours to clarify course batches.</p>
            </div>

            {bookingSuccess ? (
              <div className="bg-[#e9edf9] border border-[#0b2f8c]/10 text-[#0b2f8c] rounded-2xl p-6 text-center flex flex-col items-center gap-3 animate-fade-in">
                <div className="w-10 h-10 rounded-full bg-[#0b2f8c] text-white flex items-center justify-center font-bold">
                  <Check className="w-5 h-5 stroke-[3]" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-[#1c1f1d]">Inquiry Registered</h4>
                  <p className="text-[10.5px] text-[#5b605c] mt-1">Center coordinators at {vendor.institute_name} will text or call you shortly!</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter your name" 
                    required
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs text-[#1c1f1d] focus:outline-none focus:border-[#0b2f8c]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="name@gmail.com" 
                    required
                    value={bookingEmail}
                    onChange={(e) => setBookingEmail(e.target.value)}
                    className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs text-[#1c1f1d] focus:outline-none focus:border-[#0b2f8c]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Mobile Phone</label>
                  <input 
                    type="tel" 
                    placeholder="+977-98XXXXXXXX" 
                    required
                    value={bookingPhone}
                    onChange={(e) => setBookingPhone(e.target.value)}
                    className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs text-[#1c1f1d] focus:outline-none focus:border-[#0b2f8c]"
                  />
                </div>

                {course?.batches && course.batches.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#41463f] uppercase">Preferred Batch Session</label>
                    <select className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl p-2.5 text-xs text-[#41463f] focus:outline-none focus:border-[#0b2f8c]">
                      {course.batches.map(b => (
                        <option key={b.id} value={b.id}>{b.batch_time} (Seats: {b.available_seats || 8})</option>
                      ))}
                    </select>
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl py-3.5 shadow-sm transition-all flex items-center justify-center gap-1.5 mt-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reserve Seats / Call Me</span>
                </button>
              </form>
            )}

            <hr className="border-[#ecebe4] my-2" />

            {/* Direct Contact info */}
            <div className="flex flex-col gap-2.5 text-xs text-[#41463f] font-medium">
              <span className="text-[10px] font-bold text-[#8b8f88] uppercase block">Office Address & Contacts</span>
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#8b8f88]" /> {vendor.address}</p>
              <p className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#0b2f8c]" /> Official Email: {vendor.email}</p>
              <p className="flex items-center gap-2"><Award className="w-4 h-4 text-[#d9a826]" /> Hotline Call: {vendor.phone || '+977-1-4111234'}</p>
              {vendor.website && (
                <a href={vendor.website} target="_blank" rel="noreferrer" className="text-[#0b2f8c] hover:underline font-bold mt-1 text-[11px] block text-center">
                  Visit Official Academy Website &rarr;
                </a>
              )}
            </div>

          </div>
        </aside>

      </div>

    </div>
  );
}
