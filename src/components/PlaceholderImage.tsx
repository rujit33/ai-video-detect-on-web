import React from 'react';

interface PlaceholderProps {
  label: string;
  className?: string;
}

export default function PlaceholderImage({ label, className = '' }: PlaceholderProps) {
  return (
    <div 
      className={`sp-diagonal-stripe w-full h-full flex flex-col items-center justify-center relative select-none ${className}`}
    >
      <span className="font-mono text-[11px] text-[#a7a59c] uppercase tracking-wider text-center px-4 bg-white/70 py-1 rounded shadow-sm">
        {label}
      </span>
    </div>
  );
}
