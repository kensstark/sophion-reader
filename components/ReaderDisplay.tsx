import React from 'react';
import { WordData } from '../types';

interface ReaderDisplayProps {
  word: WordData | null;
  className?: string;
}

export const ReaderDisplay: React.FC<ReaderDisplayProps> = ({ word, className }) => {
  if (!word) {
    return (
      <div className={`flex items-center justify-center h-64 text-neutral-500 ${className}`}>
        <span className="text-xl font-light">Ready to read</span>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col items-center justify-center py-20 w-full overflow-hidden select-none ${className}`}>
      {/* Guide Lines - Top and Bottom */}
      <div className="absolute top-0 bottom-0 left-1/2 w-px -ml-[0.5px] opacity-10 flex flex-col justify-between h-full pointer-events-none">
         <div className="h-12 bg-white w-px mx-auto opacity-20"></div>
         <div className="h-12 bg-white w-px mx-auto opacity-20"></div>
      </div>

      <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-baseline w-full max-w-4xl mx-auto">
        {/* Left part of the word */}
        <div className="text-right font-serif text-5xl md:text-7xl lg:text-8xl text-neutral-200 whitespace-pre">
          {word.left}
        </div>

        {/* Center / Pivot Character */}
        <div className="text-center font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-reader-highlight px-0.5">
          {word.center}
        </div>

        {/* Right part of the word */}
        <div className="text-left font-serif text-5xl md:text-7xl lg:text-8xl text-neutral-200 whitespace-pre">
          {word.right}
        </div>
      </div>

      {/* Horizontal guide lines for aesthetic structure (inspired by image) */}
      <div className="absolute w-full max-w-xl h-32 border-t border-b border-neutral-800 pointer-events-none top-1/2 -translate-y-1/2 opacity-50"></div>
    </div>
  );
};
