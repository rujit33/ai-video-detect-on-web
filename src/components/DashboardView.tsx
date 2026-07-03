import React, { useState, useEffect } from 'react';
import { 
  User, Lock, Mail, Building2, CheckCircle, XCircle, Plus, Trash2, 
  Award, Shield, Laptop, ChevronDown, LogOut, Key, FileText, 
  LayoutDashboard, MapPin, Phone, Globe, Star, Calendar, RefreshCw
} from 'lucide-react';
import { api, loginUser, registerUser, logoutUser, getCurrentUser, getAuthToken } from '../api';
import { Category, Course, VendorProfile, Review } from '../types';

interface DashboardViewProps {
  onNavigate: (view: string, params?: any) => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const [user, setUser] = useState(getCurrentUser());
  const [token, setToken] = useState(getAuthToken());

  // Auth States
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'vendor' | 'admin'>('student');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // General App Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  
  // Vendor specific states
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);
  
  // New Course Form
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCoursePrice, setNewCoursePrice] = useState(12000);
  const [newCourseLevel, setNewCourseLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [newCourseDuration, setNewCourseDuration] = useState('8 Weeks');
  const [newCourseSubId, setNewCourseSubId] = useState<number>(1);
  const [courseCreated, setCourseCreated] = useState(false);

  // New Vendor Profile Form
  const [instName, setInstName] = useState('');
  const [instDesc, setInstDesc] = useState('');
  const [instAddress, setInstAddress] = useState('');
  const [instPhone, setInstPhone] = useState('');
  const [instEmail, setInstEmail] = useState('');
  const [instWebsite, setInstWebsite] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [user, token]);

  const loadDashboardData = async () => {
    try {
      const catsRes = await api.getCategories();
      setCategories(catsRes);
      
      const coursesRes = await api.getCourses();
      setCourses(coursesRes.data || []);
      
      const vendorsRes = await api.getVendors();
      setVendors(vendorsRes);

      if (user) {
        if (user.role === 'vendor') {
          // find this user's profile
          const myProf = vendorsRes.find(v => v.user_id === user.id);
          if (myProf) {
            setVendorProfile(myProf);
            // Pre-populate form
            setInstName(myProf.institute_name);
            setInstDesc(myProf.description);
            setInstAddress(myProf.address || '');
            setInstPhone(myProf.phone || '');
            setInstEmail(myProf.email || '');
            setInstWebsite(myProf.website || '');
          } else {
            setVendorProfile(null);
          }
        }
      }
    } catch (e) {
      console.error('Error loading dashboard datasets:', e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await loginUser(email, password);
      setUser(res.user);
      setToken(res.token);
      setAuthSuccess(`Welcome back, ${res.user.name}!`);
    } catch (err: any) {
      setAuthError(err.message || 'Invalid login credentials. Try testing default users.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await registerUser(name, email, password, role);
      setUser(res.user);
      setToken(res.token);
      setAuthSuccess('Account registered successfully!');
    } catch (err: any) {
      setAuthError(err.message || 'Failed to register account.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setToken(null);
    setVendorProfile(null);
    setAuthSuccess('');
  };

  // Vendor Action: Create Vendor Profile setup
  const handleCreateVendorProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const prof = await api.createVendorProfile({
        institute_name: instName,
        description: instDesc,
        address: instAddress,
        phone: instPhone,
        email: instEmail,
        website: instWebsite
      });
      setVendorProfile(prof);
      alert('Your institute profile setup request was submitted! It is in "pending" status until Approved by an Admin.');
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Could not submit profile.');
    }
  };

  // Vendor Action: Create New Course
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorProfile) return;
    try {
      await api.createCourse({
        title: newCourseTitle,
        description: newCourseDesc,
        price: newCoursePrice,
        level: newCourseLevel,
        duration: newCourseDuration,
        subcategory_id: newCourseSubId,
      });
      setCourseCreated(true);
      setNewCourseTitle('');
      setNewCourseDesc('');
      setTimeout(() => {
        setCourseCreated(false);
      }, 3000);
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to submit course.');
    }
  };

  // Admin Action: Approve Pending Vendor Profiles
  const handleApproveVendor = async (vendorId: number) => {
    try {
      await api.approveVendorProfile(vendorId);
      alert('Institute has been Approved successfully! The verified badge seal is now active on search lists.');
      loadDashboardData();
    } catch (err: any) {
      alert('Could not update status.');
    }
  };

  // Pre-seed Helper login triggers
  const handleQuickLogin = async (userEmail: string, roleName: string) => {
    setEmail(userEmail);
    setPassword('secret123');
    setAuthTab('login');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      
      {/* 1. UNAUTHENTICATED PANEL */}
      {!user ? (
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-6">
          
          {/* Left Column: Cozy contextual info */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:py-8">
            <span className="text-[11px] font-bold text-[#0b2f8c] uppercase tracking-wider">
              Secure Gateway Portal
            </span>
            <h1 className="text-3xl font-extrabold text-[#1c1f1d] tracking-tight">
              Access the SkillPlus Nepal Directory
            </h1>
            <p className="text-[#41463f] text-sm leading-relaxed">
              Sign in to book dynamic seats, read and submit authenticated course reviews, manage your training academy, or review pending student credentials.
            </p>

            {/* Quick Testing accounts panel */}
            <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-2xl p-5">
              <span className="text-[10px] font-bold text-[#0b2f8c] uppercase tracking-widest block mb-3.5">
                Quick-Test seed Accounts
              </span>
              <div className="flex flex-col gap-2.5">
                {[
                  { email: 'student@skillplus.np', label: 'Student (Bookings & Reviews)' },
                  { email: 'vendor@broadway.np', label: 'Vendor (Academy Courses & Batches)' },
                  { email: 'admin@skillplus.np', label: 'Admin (Verify Centers & Approvals)' }
                ].map((acc, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickLogin(acc.email, acc.label)}
                    className="flex items-center justify-between bg-white border border-[#ecebe4] hover:border-[#0b2f8c] p-2.5 rounded-xl text-left transition-all text-xs text-[#41463f] font-semibold cursor-pointer"
                  >
                    <span>{acc.label}</span>
                    <span className="font-mono text-[10px] text-[#0b2f8c] bg-[#e9edf9] px-2 py-0.5 rounded">
                      {acc.email}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#8b8f88] mt-3 font-medium">Use password <code className="font-mono text-xs text-[#0b2f8c]">secret123</code> for all seed accounts.</p>
            </div>
          </div>

          {/* Right Column: Interactive Login/Register Form */}
          <div className="lg:col-span-7 bg-white border border-[#ecebe4] rounded-2xl p-6 md:p-8 shadow-sm">
            
            {/* Toggle Tab header */}
            <div className="flex border-b border-[#ecebe4] mb-6">
              <button
                onClick={() => setAuthTab('login')}
                className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 bg-transparent ${
                  authTab === 'login' ? 'border-[#0b2f8c] text-[#0b2f8c]' : 'border-transparent text-[#8b8f88]'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setAuthTab('register')}
                className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 bg-transparent ${
                  authTab === 'register' ? 'border-[#0b2f8c] text-[#0b2f8c]' : 'border-transparent text-[#8b8f88]'
                }`}
              >
                Register Account
              </button>
            </div>

            {/* Error & Success Messages */}
            {authError && (
              <div className="bg-[#fdeeea] text-[#c0532f] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
            {authSuccess && (
              <div className="bg-[#e9edf9] text-[#0b2f8c] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Email address</label>
                  <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#8b8f88]" />
                    <input 
                      type="email" 
                      placeholder="name@gmail.com" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-transparent text-xs w-full focus:outline-none text-[#1c1f1d]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Password</label>
                  <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#8b8f88]" />
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-transparent text-xs w-full focus:outline-none text-[#1c1f1d]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl py-3.5 transition-all mt-3 shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Key className="w-4 h-4" />
                  <span>Secure Login</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Full Name</label>
                  <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#8b8f88]" />
                    <input 
                      type="text" 
                      placeholder="e.g. Bibek Thapa" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-transparent text-xs w-full focus:outline-none text-[#1c1f1d]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Email address</label>
                  <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#8b8f88]" />
                    <input 
                      type="email" 
                      placeholder="name@gmail.com" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-transparent text-xs w-full focus:outline-none text-[#1c1f1d]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Password</label>
                  <div className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#8b8f88]" />
                    <input 
                      type="password" 
                      placeholder="Min 6 characters" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-transparent text-xs w-full focus:outline-none text-[#1c1f1d]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-[#41463f] uppercase">Role Account Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'student', label: 'Student' },
                      { id: 'vendor', label: 'Training Center' },
                      { id: 'admin', label: 'Admin Approval' }
                    ].map((rl) => (
                      <button
                        key={rl.id}
                        type="button"
                        onClick={() => setRole(rl.id as any)}
                        className={`py-3 px-2 rounded-xl border text-[11px] font-bold transition-all ${
                          role === rl.id 
                            ? 'bg-[#0b2f8c] border-[#0b2f8c] text-white' 
                            : 'bg-white border-[#ecebe4] text-[#41463f] hover:border-[#0b2f8c]'
                        }`}
                      >
                        {rl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl py-3.5 transition-all mt-3"
                >
                  Create Skill Account
                </button>
              </form>
            )}

          </div>

        </div>
      ) : (
        
        /* 2. AUTHENTICATED ROLES PANELS */
        <div className="flex flex-col gap-8">
          
          {/* Header Row */}
          <div className="bg-white border border-[#ecebe4] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#0b2f8c]/10 text-[#0b2f8c] flex items-center justify-center font-extrabold text-lg">
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <h2 className="font-extrabold text-base text-[#1c1f1d]">
                  Welcome, {user.name}
                </h2>
                <span className="bg-[#fbf2da] text-[#c4781a] font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded mt-1 inline-block">
                  Role: {user.role.toUpperCase()} Key ID: #{user.id}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="bg-[#1c1f1d] hover:bg-black text-white text-xs font-bold rounded-xl px-4 py-2.5 flex items-center gap-1.5 border-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>

          {/* ROLE: STUDENT DASHBOARD */}
          {user.role === 'student' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: List active bookings/inquiries */}
              <div className="md:col-span-8 flex flex-col gap-6">
                <div className="bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
                  <h3 className="font-extrabold text-sm text-[#1c1f1d] mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#0b2f8c]" />
                    <span>Your Seat Inquiries & Bookings</span>
                  </h3>

                  <div className="flex flex-col gap-3">
                    <div className="bg-[#f4f6fc] border border-[#0b2f8c]/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <h4 className="font-bold text-[#0b2f8c]">MERN Stack Development Masterclass</h4>
                        <p className="text-[#5b605c] mt-0.5">Broadway Infosys &bull; Kathmandu Center</p>
                        <p className="text-[10px] text-[#8b8f88] mt-1 font-mono">Booked on: July 2, 2026</p>
                      </div>

                      <span className="bg-[#e9edf9] text-[#0b2f8c] font-bold px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider self-start sm:self-center">
                        Coordinators Called
                      </span>
                    </div>

                    <div className="bg-[#fbfaf7] border border-[#ecebe4] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <h4 className="font-bold text-[#1c1f1d]">Premium Coffee Barista Certification</h4>
                        <p className="text-[#5b605c] mt-0.5">Gateway Culinary Arts &bull; Lalitpur Hub</p>
                        <p className="text-[10px] text-[#8b8f88] mt-1 font-mono">Inquired on: June 28, 2026</p>
                      </div>

                      <span className="bg-[#fbf2da] text-[#c4781a] font-bold px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider self-start sm:self-center">
                        Pending seat confirmation
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Profile quick stats */}
              <div className="md:col-span-4 bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-extrabold text-xs text-[#1c1f1d] uppercase tracking-widest border-b border-[#f0eee7] pb-3">
                  Account Statistics
                </h3>
                <div className="flex items-center justify-between text-xs text-[#5b605c]">
                  <span>Seat Requests</span>
                  <span className="font-bold text-[#1c1f1d]">2 Enrolls</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#5b605c]">
                  <span>Written Reviews</span>
                  <span className="font-bold text-[#1c1f1d]">1 Submitted</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#5b605c]">
                  <span>Certification Progress</span>
                  <span className="font-bold text-[#0b2f8c]">1 Active</span>
                </div>
              </div>

            </div>
          )}

          {/* ROLE: VENDOR DASHBOARD */}
          {user.role === 'vendor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Profile setup area (lg:col-span-4) */}
              <div className="lg:col-span-4 bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
                <h3 className="font-extrabold text-xs text-[#1c1f1d] uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0b2f8c]" />
                  <span>Academy Details Profile</span>
                </h3>

                {vendorProfile ? (
                  <div className="flex flex-col gap-4">
                    <div className="bg-[#f4f6fc] border border-[#0b2f8c]/5 rounded-xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase text-[#0b2f8c]">Verification Seal</span>
                        <span className={`font-bold uppercase text-[9px] px-2 py-0.5 rounded ${
                          vendorProfile.status === 'approved' ? 'bg-[#e9edf9] text-[#0b2f8c]' : 'bg-[#fbf2da] text-[#c4781a]'
                        }`}>
                          {vendorProfile.status}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-[#1c1f1d] text-sm">{vendorProfile.institute_name}</h4>
                      <p className="text-[#5b605c] mt-1 line-clamp-2">{vendorProfile.description}</p>
                    </div>

                    <div className="flex flex-col gap-2.5 text-xs text-[#41463f] font-medium border-t border-[#f0eee7] pt-4">
                      <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#8b8f88]" /> {vendorProfile.address}</p>
                      <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#8b8f88]" /> {vendorProfile.phone}</p>
                      <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#8b8f88]" /> {vendorProfile.email}</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleCreateVendorProfile} className="flex flex-col gap-3.5">
                    <p className="text-[11px] text-[#8b8f88] leading-normal mb-1">Set up your vocational center record so you can create customized training programs and batch sessions.</p>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#41463f] uppercase">Academy Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Pokhara Mechanical Academy" 
                        required
                        value={instName}
                        onChange={(e) => setInstName(e.target.value)}
                        className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#41463f] uppercase">Academy Bio</label>
                      <textarea 
                        placeholder="Provide training specializations, facilities description..." 
                        required
                        rows={2}
                        value={instDesc}
                        onChange={(e) => setInstDesc(e.target.value)}
                        className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#41463f] uppercase">Street Address</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Pokhara, Kaski, Nepal" 
                        required
                        value={instAddress}
                        onChange={(e) => setInstAddress(e.target.value)}
                        className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#41463f] uppercase">Hotline Mobile</label>
                      <input 
                        type="text" 
                        placeholder="+977-98XXXXXXXX" 
                        required
                        value={instPhone}
                        onChange={(e) => setInstPhone(e.target.value)}
                        className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#41463f] uppercase">Contact Email</label>
                      <input 
                        type="email" 
                        placeholder="contact@academy.np" 
                        required
                        value={instEmail}
                        onChange={(e) => setInstEmail(e.target.value)}
                        className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl py-3 mt-1"
                    >
                      Initialize Center Profile
                    </button>
                  </form>
                )}
              </div>

              {/* Course & Batches registration panel (lg:col-span-8) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                
                {/* 1. Register/Submit Courses */}
                <div className="bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
                  <h3 className="font-extrabold text-sm text-[#1c1f1d] mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Laptop className="w-4 h-4 text-[#0b2f8c]" />
                    <span>Manage Your Vocational Programs</span>
                  </h3>

                  {vendorProfile ? (
                    <div>
                      {courseCreated && (
                        <div className="bg-[#e9edf9] text-[#0b2f8c] text-xs font-bold p-3.5 rounded-xl mb-4 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span>Vocational training course published successfully! It is active on results directories.</span>
                        </div>
                      )}

                      <form onSubmit={handleCreateCourse} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#41463f] uppercase">Course Title</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Advance French Pastry Arts" 
                            required
                            value={newCourseTitle}
                            onChange={(e) => setNewCourseTitle(e.target.value)}
                            className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#41463f] uppercase">Syllabus Price (Tuition Fee)</label>
                          <input 
                            type="number" 
                            required
                            value={newCoursePrice}
                            onChange={(e) => setNewCoursePrice(parseInt(e.target.value))}
                            className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                          <label className="text-[10px] font-bold text-[#41463f] uppercase">Course Description</label>
                          <textarea 
                            placeholder="Detail modular segments, equipment access, examination prep details..." 
                            required
                            rows={2}
                            value={newCourseDesc}
                            onChange={(e) => setNewCourseDesc(e.target.value)}
                            className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#41463f] uppercase">Difficulty Level</label>
                          <select 
                            value={newCourseLevel}
                            onChange={(e) => setNewCourseLevel(e.target.value as any)}
                            className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl p-2.5 text-xs focus:outline-none"
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-[#41463f] uppercase">Syllabus Subcategory</label>
                          <select 
                            value={newCourseSubId}
                            onChange={(e) => setNewCourseSubId(parseInt(e.target.value))}
                            className="bg-[#f5f5f2] border border-[#e1dfd6] rounded-xl p-2.5 text-xs focus:outline-none"
                          >
                            {categories.map(cat => (
                              <optgroup key={cat.id} label={cat.name}>
                                {(cat.subcategories || []).map(sub => (
                                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>

                        <button 
                          type="submit"
                          className="sm:col-span-2 bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl py-3.5 mt-2"
                        >
                          Publish Training Program
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="bg-[#f5f5f2] rounded-xl p-6 text-center text-xs text-[#8b8f88]">
                      Please fill out your "Academy Details Profile" on the left first to enable publishing programs.
                    </div>
                  )}
                </div>

                {/* Published programs summary list */}
                {vendorProfile && (
                  <div className="bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
                    <h4 className="font-extrabold text-xs text-[#1c1f1d] uppercase tracking-wider mb-3">Published catalog items</h4>
                    <div className="flex flex-col gap-2">
                      {courses.filter(c => c.vendor_profile_id === vendorProfile.id).map(c => (
                        <div key={c.id} className="flex items-center justify-between bg-[#fbfaf7] p-3 rounded-lg border border-[#ecebe4] text-xs">
                          <span className="font-bold text-[#1c1f1d]">{c.title}</span>
                          <span className="font-bold text-[#0b2f8c]">रू {c.price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* ROLE: ADMIN DASHBOARD */}
          {user.role === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
              
              {/* Approvals side block (lg:col-span-8) */}
              <div className="lg:col-span-8 bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm">
                <h3 className="font-extrabold text-sm text-[#1c1f1d] mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#0b2f8c]" />
                  <span>Pending Training Centers</span>
                </h3>

                <p className="text-[#8b8f88] text-xs leading-normal mb-5">Ensure newly registered academies have ISO or CTEVT credentials before granting the "Verified" seal badging.</p>

                <div className="flex flex-col gap-4">
                  {vendors.map((vend) => (
                    <div 
                      key={vend.id} 
                      className="bg-[#fbfaf7] border border-[#ecebe4] rounded-xl p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-[#1c1f1d] text-sm">{vend.institute_name}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            vend.status === 'approved' ? 'bg-[#e9edf9] text-[#0b2f8c]' : 'bg-[#fbf2da] text-[#c4781a]'
                          }`}>
                            {vend.status}
                          </span>
                        </div>
                        
                        <p className="text-[#5b605c] mt-1">{vend.description}</p>
                        <p className="text-[10px] text-[#8b8f88] mt-2 font-medium">Location: {vend.address} &bull; Hotline: {vend.phone}</p>
                      </div>

                      {vend.status === 'pending' && (
                        <button
                          onClick={() => handleApproveVendor(vend.id)}
                          className="bg-[#0b2f8c] hover:bg-[#082567] text-white text-xs font-bold rounded-xl px-4 py-2.5 shrink-0 self-start sm:self-center"
                        >
                          Approve Verified Seal
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin stats block (lg:col-span-4) */}
              <div className="lg:col-span-4 bg-white border border-[#ecebe4] rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-extrabold text-xs text-[#1c1f1d] uppercase tracking-widest border-b border-[#f0eee7] pb-3">
                  Ecosystem Overview
                </h3>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5b605c]">Vocational Centers</span>
                  <span className="font-bold text-[#1c1f1d]">{vendors.length} Total</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5b605c]">Published Programs</span>
                  <span className="font-bold text-[#1c1f1d]">{courses.length} Active</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#5b605c]">Student Enrolls</span>
                  <span className="font-bold text-[#1c1f1d]">14,242 students</span>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
