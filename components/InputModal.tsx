import React, { useState, useRef } from 'react';
import { X, Upload, AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { extractTextFromPdf } from '../services/pdfService';

interface InputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadText: (text: string) => void;
  currentTextLength: number;
}

export const InputModal: React.FC<InputModalProps> = ({ isOpen, onClose, onLoadText, currentTextLength }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleTextSubmit = () => {
    if (!inputText.trim()) return;
    onLoadText(inputText);
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    try {
      if (file.type === 'application/pdf') {
        const text = await extractTextFromPdf(file);
        onLoadText(text);
        onClose();
      } else if (file.type === 'text/plain') {
        const text = await file.text();
        onLoadText(text);
        onClose();
      } else {
        throw new Error('Unsupported file type. Please upload PDF or TXT.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to read file.');
    } finally {
      setIsProcessing(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-neutral-800">
          <h2 className="text-xl font-semibold text-white">Load Content</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'text' 
                  ? 'bg-neutral-800 text-white' 
                  : 'bg-transparent text-neutral-500 hover:bg-neutral-800/50'
              }`}
            >
              Paste Text
            </button>
            <button
              onClick={() => setActiveTab('file')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'file' 
                  ? 'bg-neutral-800 text-white' 
                  : 'bg-transparent text-neutral-500 hover:bg-neutral-800/50'
              }`}
            >
              Upload File (PDF)
            </button>
          </div>

          {activeTab === 'text' ? (
            <div className="space-y-4">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your text here..."
                className="w-full h-64 bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-neutral-300 placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-600 resize-none font-sans"
              />
              <div className="flex justify-between items-center">
                <button
                  onClick={() => setInputText('')}
                  disabled={!inputText}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-neutral-400"
                  title="Clear Text"
                >
                  <Trash2 size={18} />
                  <span className="text-sm font-medium">Clear</span>
                </button>
                <button
                  onClick={handleTextSubmit}
                  disabled={!inputText.trim()}
                  className="bg-white text-black px-6 py-2 rounded-full font-semibold hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Start Reading
                </button>
              </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-neutral-800 rounded-xl bg-neutral-950/50 relative">
              {isProcessing ? (
                <div className="flex flex-col items-center gap-4 animate-pulse">
                  <Loader2 size={48} className="animate-spin text-neutral-500" />
                  <p className="text-neutral-400">Processing document...</p>
                </div>
              ) : (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload size={48} className="text-neutral-600 mb-4" />
                  <p className="text-neutral-300 font-medium text-lg">Click or Drag PDF/TXT file</p>
                  <p className="text-neutral-500 text-sm mt-2">Maximum file size: 10MB</p>
                  {error && (
                    <div className="absolute bottom-4 left-4 right-4 bg-red-900/20 border border-red-900/50 text-red-200 p-3 rounded-lg flex items-center gap-2 text-sm">
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};