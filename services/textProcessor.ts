import { WordData } from '../types';

/**
 * Calculates the Optimal Recognition Point (ORP) index for a given word.
 * This is usually slightly to the left of the center.
 */
const getPivotIndex = (word: string): number => {
  const len = word.length;
  if (len === 1) return 0;
  if (len >= 2 && len <= 5) return Math.ceil(len / 2) - 1;
  if (len >= 6 && len <= 9) return Math.ceil(len / 2) - 1; // slightly left bias
  if (len >= 10 && len <= 13) return 3; // Fixed focus for long words
  return 4; // Max pivot index
};

export const processTextToWords = (text: string): WordData[] => {
  // Replace newlines with spaces to maintain flow, but keep paragraph breaks as slight pauses
  const cleanText = text.replace(/\s+/g, ' ').trim();
  const rawWords = cleanText.split(' ');

  return rawWords.map((word) => {
    // Strip punctuation for the center character calculation if needed, 
    // but we generally want to display it.
    
    // We want the pivot to be on a letter, not a punctuation mark if possible.
    // Simple heuristic: pivot based on the whole string length for now.
    const pivotIndex = getPivotIndex(word);
    
    return {
      original: word,
      left: word.substring(0, pivotIndex),
      center: word[pivotIndex] || '',
      right: word.substring(pivotIndex + 1),
      hasPunctuation: /[.!?:;,]/.test(word),
      length: word.length,
    };
  });
};

export const calculateDelay = (word: WordData, baseWpm: number): number => {
  const baseDelay = 60000 / baseWpm;
  let factor = 1;

  // Slow down for long words
  if (word.length > 8) factor = 1.3;
  if (word.length > 12) factor = 1.6;

  // Punctuation pauses
  const lastChar = word.original.slice(-1);
  if (['.', '!', '?'].includes(lastChar)) factor = 2.0;
  else if ([',', ';', ':'].includes(lastChar)) factor = 1.5;

  return baseDelay * factor;
};
