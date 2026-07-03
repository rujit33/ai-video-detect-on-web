import React, { useState, useEffect } from 'react';
import { Menu, X, Laptop, LogIn, User as UserIcon } from 'lucide-react';
import { getCurrentUser } from '../api';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuthModal?: () => void;
}

export default function Header({ currentView, onNavigate, onOpenAuthModal }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(getCurrentUser());

  // Listen for user state changes periodically
  useEffect(() => {
    const handleStorageChange = () => {
      setUser(getCurrentUser());
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Interval check as backup
    const interval = setInterval(() => {
      const currentUser = getCurrentUser();
      if (JSON.stringify(currentUser) !== JSON.stringify(user)) {
        setUser(currentUser);
      }
    }, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'categories', label: 'Categories' },
    { id: 'institutes', label: 'Institutes' },
    { id: 'courses', label: 'Courses' },
    { id: 'compare', label: 'Compare' },
  ];

  const handleLinkClick = (viewId: string) => {
    onNavigate(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#ecebe4] shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Logo and Brand */}
        <div 
          onClick={() => onNavigate('home')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="relative w-[34px] h-[34px] bg-[#0b2f8c] rounded-[9px] rotate-45 flex items-center justify-center transition-transform group-hover:scale-105 duration-300">
            <div className="w-[11px] h-[11px] bg-[#d9a826] rounded-[3px] -rotate-45" />
          </div>
          
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-[#1c1f1d]">SkillPlus</span>
            <span className="text-[#0b2f8c]"> Nepal</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = currentView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`text-sm font-bold transition-all bg-transparent ${
                  isActive 
                    ? 'text-[#0b2f8c]' 
                    : 'font-medium text-[#41463f] hover:text-[#0b2f8c]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right side Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => handleLinkClick('dashboard')}
            className="border border-[#d8d6cc] text-[#41463f] text-sm font-bold rounded-[11px] px-4 py-2 hover:border-[#0b2f8c] hover:text-[#0b2f8c] transition-all bg-transparent"
          >
            List your institute
          </button>
          
          {user ? (
            <button
              onClick={() => handleLinkClick('dashboard')}
              className="bg-[#1c1f1d] hover:bg-black text-white text-sm font-bold rounded-[11px] px-5 py-2 transition-all flex items-center gap-2"
            >
              <UserIcon className="w-4 h-4 text-[#d9a826]" />
              {user.name.split(' ')[0]}
            </button>
          ) : (
            <button
              onClick={() => handleLinkClick('dashboard')}
              className="bg-[#1c1f1d] hover:bg-black text-white text-sm font-bold rounded-[11px] px-5 py-2 transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign in
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-3">
          {user && (
            <button
              onClick={() => onNavigate('dashboard')}
              className="bg-[#1c1f1d] text-white p-2 rounded-xl"
            >
              <UserIcon className="w-4 h-4 text-[#d9a826]" />
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-[#d8d6cc] rounded-xl text-[#1c1f1d] hover:border-[#0b2f8c]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#ecebe4] bg-[#fbfaf7] py-6 px-6 flex flex-col gap-4 animate-fade-in">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`text-left py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-[#0b2f8c]/10 text-[#0b2f8c] font-bold' 
                      : 'text-[#41463f] hover:bg-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
          
          <hr className="border-[#ecebe4]" />
          
          <div className="flex flex-col gap-3">
            <button
              onClick={() => handleLinkClick('dashboard')}
              className="w-full text-center border border-[#d8d6cc] text-[#41463f] text-sm font-bold rounded-xl py-3 hover:border-[#0b2f8c]"
            >
              List Your Institute
            </button>
            
            {!user && (
              <button
                onClick={() => handleLinkClick('dashboard')}
                className="w-full text-center bg-[#0b2f8c] text-white text-sm font-bold rounded-xl py-3"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
