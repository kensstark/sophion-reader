import React, { useState } from 'react';
import { useReaderEngine } from './hooks/useReaderEngine';
import { ReaderDisplay } from './components/ReaderDisplay';
import { Controls } from './components/Controls';
import { InputModal } from './components/InputModal';
import { Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const {
    status,
    currentWord,
    wpm,
    setWpm,
    loadText,
    togglePlay,
    reset,
    seek,
    progress,
    words
  } = useReaderEngine();

  const [isInputModalOpen, setInputModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans selection:bg-red-900 selection:text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-6 border-b border-neutral-900/50">
        <div className="flex items-center gap-2">
          <Sparkles className="text-white" size={24} />
          <h1 className="text-xl font-bold tracking-tight">Sophion</h1>
        </div>
        <div className="text-xs font-mono text-neutral-600">
          {words.length} words loaded
        </div>
      </header>

      {/* Main Reading Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative min-h-[50vh]">
         {/* Background textural elements */}
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-900/20 via-[#050505] to-[#050505] pointer-events-none" />
         
         <ReaderDisplay word={currentWord} />
         
         <div className="absolute bottom-10 right-10 text-neutral-700 font-mono text-sm opacity-50 select-none">
            RSVP Technology
         </div>
      </main>

      {/* Controls Footer */}
      <footer className="pb-12 pt-6 bg-gradient-to-t from-[#050505] to-transparent z-20">
        <Controls
          status={status}
          wpm={wpm}
          progress={progress}
          onTogglePlay={togglePlay}
          onReset={reset}
          onWpmChange={setWpm}
          onSeek={seek}
          onOpenSettings={() => setInputModalOpen(true)}
        />
      </footer>

      <InputModal 
        isOpen={isInputModalOpen} 
        onClose={() => setInputModalOpen(false)} 
        onLoadText={loadText}
        currentTextLength={words.length}
      />
    </div>
  );
};

export default App;