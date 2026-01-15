export enum ReaderStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
}

export interface WordData {
  original: string;
  left: string;
  center: string;
  right: string;
  hasPunctuation: boolean;
  length: number;
}

export interface ReaderSettings {
  wpm: number;
  chunkSize: number; // For future expansion (showing multiple words)
}

export interface TextSource {
  type: 'text' | 'pdf';
  content: string;
  fileName?: string;
}
