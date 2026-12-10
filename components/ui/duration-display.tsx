import React from "react";
import { cn } from "@/lib/utils";

interface DurationDisplayProps {
  startDate?: string | Date;
  endDate?: string | Date;
  className?: string;
  showArrow?: boolean;
}

export function DurationDisplay({
  startDate,
  endDate,
  className,
  showArrow = true,
}: DurationDisplayProps) {
  const calculateDuration = () => {
    if (!startDate || !endDate) return null;

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Check if dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const duration = calculateDuration();

  if (duration === null) {
    return null;
  }

  return (
    <div className={cn("flex items-center justify-center", className)}>
      {/* Duration Badge with arrow at bottom */}
      <div className="relative group">
        <div className="bg-white border-2 border-slate-200 text-slate-700 text-sm font-medium px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 group-hover:border-blue-300 group-hover:bg-blue-50">
          <span className="text-slate-600 font-normal">Duration:</span>{' '}
          <span className="font-semibold text-[#08356c]">{duration} {duration === 1 ? 'day' : 'days'}</span>
        </div>
        
        {/* Arrow at the bottom center of the duration box */}
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-slate-400"></div>
        </div>
        
        {/* Subtle glow effect on hover */}
        <div className="absolute inset-0 bg-blue-100/50 rounded-xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10"></div>
      </div>
      
      {/* Elegant connecting line */}
      <div className="flex items-center ml-6 mt-2">
        <div className="w-8 h-px bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300"></div>
      </div>
    </div>
  );
}
