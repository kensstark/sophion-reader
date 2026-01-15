import React from 'react';
import { Play, Pause, RotateCcw, PenLine, FastForward, Rewind } from 'lucide-react';
import { ReaderStatus } from '../types';
import { MIN_WPM, MAX_WPM, WPM_STEP } from '../constants';

interface ControlsProps {
  status: ReaderStatus;
  wpm: number;
  progress: number; // 0 to 100
  onTogglePlay: () => void;
  onReset: () => void;
  onWpmChange: (wpm: number) => void;
  onSeek: (percentage: number) => void;
  onOpenSettings: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  status,
  wpm,
  progress,
  onTogglePlay,
  onReset,
  onWpmChange,
  onSeek,
  onOpenSettings,
}) => {
  const isPlaying = status === ReaderStatus.PLAYING;

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto px-4">
      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-neutral-800 rounded-full cursor-pointer group relative"
           onClick={(e) => {
             const rect = e.currentTarget.getBoundingClientRect();
             const x = e.clientX - rect.left;
             const p = Math.min(100, Math.max(0, (x / rect.width) * 100));
             onSeek(p);
           }}>
        <div 
          className="h-full bg-neutral-500 rounded-full transition-all duration-300 ease-out relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow-glow transition-opacity" />
        </div>
      </div>

      {/* Main Controls Row */}
      <div className="flex items-center justify-between">
        
        {/* WPM Display/Control */}
        <div className="flex flex-col gap-1 w-32">
          <label className="text-xs text-neutral-500 font-medium uppercase tracking-wider">Speed</label>
          <div className="flex items-center gap-2">
             <span className="text-xl font-bold font-sans tabular-nums text-neutral-200">{wpm}</span>
             <span className="text-xs text-neutral-500 mb-1">wpm</span>
          </div>
          <input
            type="range"
            min={MIN_WPM}
            max={MAX_WPM}
            step={WPM_STEP}
            value={wpm}
            onChange={(e) => onWpmChange(Number(e.target.value))}
            className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-neutral-200 hover:accent-reader-highlight transition-colors"
          />
        </div>

        {/* Playback Buttons */}
        <div className="flex items-center gap-6">
          <button 
            onClick={onReset}
            className="text-neutral-500 hover:text-neutral-300 transition-colors p-2"
            title="Reset to beginning"
          >
            <RotateCcw size={20} />
          </button>

          <button
            onClick={onTogglePlay}
            className={`w-16 h-16 flex items-center justify-center rounded-full transition-all duration-300 ${
              isPlaying 
                ? 'bg-neutral-800 text-white hover:bg-neutral-700' 
                : 'bg-white text-black hover:bg-neutral-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]'
            }`}
          >
            {isPlaying ? (
              <Pause size={28} fill="currentColor" />
            ) : (
              <Play size={28} fill="currentColor" className="ml-1" />
            )}
          </button>

          <button 
            onClick={onOpenSettings}
            className="text-neutral-500 hover:text-neutral-300 transition-colors p-2"
            title="Load/Edit Text"
          >
            <PenLine size={20} />
          </button>
        </div>

         {/* Placeholder for balance */}
         <div className="w-32 flex justify-end">
            <span className="text-neutral-600 text-xs font-mono">{Math.round(progress)}%</span>
         </div>
      </div>
    </div>
  );
};