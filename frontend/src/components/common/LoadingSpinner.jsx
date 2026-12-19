import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading sacred content...', fullScreen = false, size = 'md' }) => {
  const sizeMap = {
    sm: 'h-5 w-5',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#E9A832]/20 blur-md animate-pulse" />
        <Loader2 className={`${sizeMap[size] || sizeMap.md} animate-spin text-[#FEDB7A]`} />
      </div>
      {label && <p className="text-sm font-medium text-[#C8B6D8]">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1A0B26]">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
