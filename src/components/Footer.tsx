import React from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const exploreLinks = [
    { label: 'All Categories', view: 'categories' },
    { label: 'Training Institutes', view: 'institutes' },
    { label: 'Popular Courses', view: 'courses' },
    { label: 'Compare Tool', view: 'compare' },
  ];

  const vendorLinks = [
    { label: 'Apply as Institute', view: 'dashboard' },
    { label: 'Portal Sign In', view: 'dashboard' },
    { label: 'Guidelines & Fees', view: 'home' },
  ];

  const companyLinks = [
    { label: 'About SkillPlus', view: 'home' },
    { label: 'Contact Us', view: 'home' },
    { label: 'Privacy Policy', view: 'home' },
  ];

  return (
    <footer className="bg-white border-t border-[#ecebe4] pt-16 pb-8 px-6 mt-20">
      <div className="max-w-7xl mx-auto">
        {/* Main 4-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-6 mb-16">
          
          {/* Brand block (1.5fr / 4 cols) */}
          <div className="col-span-1 md:col-span-5 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="relative w-[30px] h-[30px] flex items-center justify-center">
                <div className="absolute w-[20px] h-[20px] bg-[#0b2f8c] rounded-[7px] rotate-45" />
                <div className="absolute w-[8px] h-[8px] bg-[#d9a826] rounded-[1.5px]" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[#1c1f1d]">
                <span className="text-[#0b2f8c]">SkillPlus</span> Nepal
              </span>
            </div>
            
            <p className="text-[#41463f] text-sm leading-relaxed max-w-sm">
              The leading comprehensive vocational directory and course discovery engine for technical skill building in Nepal. Find certified institutes, compare syllabus fees, and reserve your future seats.
            </p>
            
            {/* 4 Circular Social Icons */}
            <div className="flex items-center gap-3">
              <a href="#" className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#0b2f8c] hover:bg-[#f4f6fc] hover:border-[#0b2f8c] transition-all">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#0b2f8c] hover:bg-[#f4f6fc] hover:border-[#0b2f8c] transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#0b2f8c] hover:bg-[#f4f6fc] hover:border-[#0b2f8c] transition-all">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-[#e1dfd6] flex items-center justify-center text-[#0b2f8c] hover:bg-[#f4f6fc] hover:border-[#0b2f8c] transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="col-span-1 md:col-span-2 md:col-start-7 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest">
              Explore
            </h3>
            <ul className="flex flex-col gap-2.5">
              {exploreLinks.map((link, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => onNavigate(link.view)}
                    className="text-sm text-[#41463f] hover:text-[#0b2f8c] transition-colors bg-transparent text-left cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: For institutes */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest">
              For Institutes
            </h3>
            <ul className="flex flex-col gap-2.5">
              {vendorLinks.map((link, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => onNavigate(link.view)}
                    className="text-sm text-[#41463f] hover:text-[#0b2f8c] transition-colors bg-transparent text-left cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="col-span-1 md:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-[#0b2f8c] uppercase tracking-widest">
              Company
            </h3>
            <ul className="flex flex-col gap-2.5">
              {companyLinks.map((link, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => onNavigate(link.view)}
                    className="text-sm text-[#41463f] hover:text-[#0b2f8c] transition-colors bg-transparent text-left cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom bar separated by hairline */}
        <div className="border-t border-[#ecebe4] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8b8f88]">
          <div>
            &copy; {new Date().getFullYear()} SkillPlus Nepal. All rights reserved.
          </div>
          <div className="flex items-center gap-1 font-medium text-[#41463f]">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>in Kathmandu, Nepal 🇳🇵</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
