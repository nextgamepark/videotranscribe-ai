
export interface TranscriptionResult {
  text: string;
  language: string;
  confidence?: number;
}

export interface ProcessingState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message: string;
}
