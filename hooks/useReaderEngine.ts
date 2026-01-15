import { useState, useEffect, useCallback, useRef } from 'react';
import { WordData, ReaderStatus } from '../types';
import { processTextToWords, calculateDelay } from '../services/textProcessor';
import { DEFAULT_WPM, DEFAULT_TEXT } from '../constants';

export const useReaderEngine = () => {
  const [status, setStatus] = useState<ReaderStatus>(ReaderStatus.IDLE);
  const [words, setWords] = useState<WordData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wpm, setWpm] = useState(DEFAULT_WPM);
  
  // Use a ref for the timer to avoid closure staleness issues in setInterval
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize with default text
  useEffect(() => {
    setWords(processTextToWords(DEFAULT_TEXT));
  }, []);

  const loadText = useCallback((text: string) => {
    setStatus(ReaderStatus.PAUSED); // Don't start immediately, let user breathe
    setCurrentIndex(0);
    setWords(processTextToWords(text));
  }, []);

  const togglePlay = useCallback(() => {
    setStatus(prev => {
      if (prev === ReaderStatus.PLAYING) return ReaderStatus.PAUSED;
      if (prev === ReaderStatus.COMPLETED) {
        setCurrentIndex(0);
        return ReaderStatus.PLAYING;
      }
      return ReaderStatus.PLAYING;
    });
  }, []);

  const reset = useCallback(() => {
    setStatus(ReaderStatus.PAUSED);
    setCurrentIndex(0);
  }, []);

  const seek = useCallback((percentage: number) => {
    if (words.length === 0) return;
    const newIndex = Math.floor((percentage / 100) * words.length);
    setCurrentIndex(Math.min(newIndex, words.length - 1));
  }, [words.length]);

  // Main Reader Loop
  useEffect(() => {
    if (status !== ReaderStatus.PLAYING) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    if (currentIndex >= words.length) {
      setStatus(ReaderStatus.COMPLETED);
      return;
    }

    const currentWord = words[currentIndex];
    const delay = calculateDelay(currentWord, wpm);

    timerRef.current = setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [status, currentIndex, wpm, words]);

  return {
    status,
    words,
    currentIndex,
    currentWord: words[currentIndex] || null,
    wpm,
    setWpm,
    loadText,
    togglePlay,
    reset,
    seek,
    progress: words.length > 0 ? (currentIndex / words.length) * 100 : 0
  };
};