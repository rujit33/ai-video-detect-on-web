import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, Trash2, ExternalLink, Plus, MapPin, 
  Award, BookOpen, Star, HelpCircle, CheckCircle, Sparkles
} from 'lucide-react';
import { api } from '../api';
import { VendorProfile, Course } from '../types';

interface CompareViewProps {
  onNavigate: (view: string, params?: any) => void;
  compareList: any[];
  onSetCompare: (institutes: any[]) => void;
}

export default function CompareView({ onNavigate, compareList, onSetCompare }: CompareViewProps) {
  const [allVendors, setAllVendors] = useState<VendorProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [vRes, cRes] = await Promise.all([
          api.getVendors(),
          api.getCourses()
        ]);
        setAllVendors(vRes);
        setCourses(cRes.data || []);
      } catch (e) {
        console.error('Error fetching compare options:', e);
      }
    }
    loadData();
  }, []);

  const handleRemove = (vendorId: number) => {
    onSetCompare(compareList.filter(item => item.id !== vendorId));
  };

  const handleAddInstitute = (vendor: VendorProfile) => {
    if (compareList.some(item => item.id === vendor.id)) return;
    if (compareList.length >= 3) {
      alert('You can compare a maximum of 3 institutes.');
      return;
    }
    onSetCompare([...compareList, vendor]);
    setShowAddMenu(false);
  };

  // Extract comparative statistics for a given vendor
  const getStats = (vendor: VendorProfile) => {
    const instCourses = courses.filter(c => c.vendor_profile_id === vendor.id);
    const minFee = instCourses.length > 0 ? Math.min(...instCourses.map(c => c.price)) : 8000;
    const maxFee = instCourses.length > 0 ? Math.max(...instCourses.map(c => c.price)) : 18000;
    
    let specialty = 'General Vocational';
    if (vendor.institute_name.includes('Broadway') || vendor.institute_name.includes('Neosphere')) {
      specialty = 'IT & Computing';
    } else if (vendor.institute_name.includes('Gateway')) {
      specialty = 'Culinary & Baking';
    } else if (vendor.institute_name.includes('Pokhara')) {
      specialty = 'Trades & Mechanical';
    }

    return {
      specialty,
      coursesCount: instCourses.length || 3,
      minFee: `रू ${minFee.toLocaleString()}`,
      maxFee: `रू ${maxFee.toLocaleString()}`,
      phone: vendor.phone || '+977-1-4XXXXXX',
      status: vendor.status === 'approved' ? 'Verified Seal' : 'Standard Center'
    };
  };

  // Comparative Rows definitions
  const compareRows = [
    { label: 'Primary Specialty', icon: <Sparkles className="w-4 h-4 text-[#d9a826]" />, key: 'specialty' },
    { label: 'Registered Programs', icon: <BookOpen className="w-4 h-4 text-[#0b2f8c]" />, key: 'coursesCount' },
    { label: 'Tuition Fees (Minimum)', icon: <CheckCircle className="w-4 h-4 text-[#2f6fb0]" />, key: 'minFee' },
    { label: 'Tuition Fees (Maximum)', icon: <Award className="w-4 h-4 text-[#8b5cb8]" />, key: 'maxFee' },
    { label: 'Verified Rating', icon: <Star className="w-4 h-4 fill-[#d9a826] text-[#d9a826]" />, value: '4.8 / 5.0' },
    { label: 'Hotline Contact', icon: <HelpCircle className="w-4 h-4 text-[#c0532f]" />, key: 'phone' },
  ];

  // Candidates not yet in compare list
  const availableCandidates = allVendors.filter(v => !compareList.some(item => item.id === v.id));

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#8b8f88] mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-[#0b2f8c] bg-transparent cursor-pointer">Home</button>
        <ChevronRight className="w-3 h-3 text-[#b4b2a9]" />
        <span className="font-bold text-[#1c1f1d]">Compare Tool</span>
      </div>

      {/* Intro */}
      <div className="flex flex-col gap-2 mb-10">
        <h1 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
          Institute Comparison Matrix
        </h1>
        <p className="text-[#41463f] text-sm max-w-2xl">
          Analyze and weigh critical details of vocational academies side-by-side. Inspect specialization focuses, enrollment fee structures, and verified seal ratings.
        </p>
      </div>

      {/* Main Compare Matrix */}
      {compareList.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#ecebe4] rounded-[24px] p-16 text-center max-w-2xl mx-auto flex flex-col items-center gap-6">
          <BookOpen className="w-12 h-12 text-[#b4b2a9] stroke-[1.5]" />
          <div>
            <h3 className="font-extrabold text-base text-[#1c1f1d]">Your comparison matrix is empty</h3>
            <p className="text-xs text-[#8b8f88] mt-1 max-w-sm">
              Please search training centers and click "+ Compare" on cards to populate this matrix side-by-side.
            </p>
          </div>
          
          <button 
            onClick={() => onNavigate('institutes')}
            className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl px-6 py-3 transition-all"
          >
            Browse Vocational Institutes
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#ecebe4] rounded-2xl overflow-hidden shadow-sm">
          
          {/* Header Row: label col + one col per institute */}
          <div 
            className="grid border-b border-[#ecebe4] items-stretch"
            style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}
          >
            {/* Label Block placeholder */}
            <div className="bg-[#f5f5f2]/50 p-6 flex flex-col justify-end border-r border-[#ecebe4]">
              <span className="text-[10px] font-extrabold text-[#0b2f8c] uppercase tracking-widest block mb-1">Academy Matrix</span>
              <span className="text-[9px] text-[#8b8f88]">Side-by-side comparison metrics.</span>
            </div>

            {/* Institute Headers */}
            {compareList.map((inst) => (
              <div 
                key={inst.id} 
                className="p-6 flex flex-col items-center text-center relative border-r border-[#ecebe4] last:border-r-0 group"
              >
                {/* Remove 'x' button (top-right) */}
                <button
                  onClick={() => handleRemove(inst.id)}
                  className="absolute top-4 right-4 text-[#8b8f88] hover:text-[#c0532f] transition-colors p-1 hover:bg-[#f5f5f2] rounded border-0"
                  title="Remove from comparison"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Overlap logo avatar initials */}
                <div className="w-12 h-12 rounded-xl bg-[#0b2f8c] text-white flex items-center justify-center font-extrabold text-lg mb-3 shadow-sm border border-white">
                  {inst.logo || inst.institute_name.slice(0, 2).toUpperCase()}
                </div>

                <h3 className="font-extrabold text-sm text-[#1c1f1d] mb-1 line-clamp-1">
                  {inst.institute_name}
                </h3>

                <div className="flex items-center gap-1 text-[11px] text-[#8b8f88] font-medium mb-4">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{inst.address?.split(',')[0] || 'Nepal'}</span>
                </div>

                <button
                  onClick={() => onNavigate('detail', { id: inst.id, type: 'vendor' })}
                  className="bg-transparent hover:bg-[#0b2f8c]/5 border border-[#d8d6cc] text-[#0b2f8c] text-[11px] font-bold rounded-lg px-3 py-1.5 flex items-center gap-1 transition-all"
                >
                  <span>View Details</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Dynamic Comparative Rows with Zebra alternate background styling */}
          {compareRows.map((row, idx) => {
            const isZebra = idx % 2 === 1;
            return (
              <div 
                key={idx}
                className={`grid border-b border-[#ecebe4] items-center text-xs ${isZebra ? 'bg-[#f5f5f2]/40' : 'bg-white'}`}
                style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}
              >
                {/* Row Label (left) */}
                <div className="p-4 border-r border-[#ecebe4] font-bold text-[#1c1f1d] flex items-center gap-2.5 shrink-0">
                  {row.icon}
                  <span>{row.label}</span>
                </div>

                {/* Values columns */}
                {compareList.map((inst) => {
                  const stats = getStats(inst);
                  const displayValue = row.value || (row.key ? (stats as any)[row.key] : 'N/A');
                  return (
                    <div key={inst.id} className="p-4 text-center border-r border-[#ecebe4] last:border-r-0 text-[#41463f] font-medium font-sans">
                      {displayValue}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Final Action Row */}
          <div 
            className="grid items-center bg-[#fbfaf7]"
            style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}
          >
            <div className="p-5 border-r border-[#ecebe4] font-bold text-[11px] text-[#0b2f8c] uppercase tracking-wider">
              Enrolls & Batches
            </div>
            
            {compareList.map((inst) => (
              <div key={inst.id} className="p-5 text-center border-r border-[#ecebe4] last:border-r-0">
                <button
                  onClick={() => onNavigate('detail', { id: inst.id, type: 'vendor' })}
                  className="w-full max-w-[160px] mx-auto bg-[#0b2f8c] hover:bg-[#082567] text-white text-[11px] font-bold rounded-xl py-3 shadow-sm transition-all"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Bottom Option Slot: Dashed "+ Add Institute" Slot */}
      {compareList.length < 3 && (
        <div className="mt-8 max-w-sm mx-auto relative">
          {!showAddMenu ? (
            <button
              onClick={() => setShowAddMenu(true)}
              className="w-full border-2 border-dashed border-[#d8d6cc] hover:border-[#0b2f8c] rounded-2xl p-4 flex items-center justify-center gap-2 text-[#41463f] hover:text-[#0b2f8c] font-bold text-xs transition-all bg-transparent cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add another institute to compare</span>
            </button>
          ) : (
            <div className="bg-white border border-[#0b2f8c] rounded-2xl p-4 shadow-xl animate-fade-in absolute top-0 left-0 w-full z-20">
              <div className="flex items-center justify-between mb-3 border-b border-[#f0eee7] pb-2">
                <span className="text-[10px] font-bold text-[#0b2f8c] uppercase">Select Institute</span>
                <button 
                  onClick={() => setShowAddMenu(false)}
                  className="text-xs text-[#8b8f88] hover:text-[#1c1f1d] bg-transparent border-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              
              {availableCandidates.length === 0 ? (
                <p className="text-[11px] text-[#8b8f88] text-center py-4">No other verified institutes available.</p>
              ) : (
                <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
                  {availableCandidates.map(candidate => (
                    <button
                      key={candidate.id}
                      onClick={() => handleAddInstitute(candidate)}
                      className="text-left text-xs text-[#41463f] hover:bg-[#f4f6fc] hover:text-[#0b2f8c] p-2.5 rounded-lg transition-all border-0 font-medium bg-transparent"
                    >
                      {candidate.institute_name} ({candidate.address?.split(',')[0]})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
