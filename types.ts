export enum VoiceName {
  FENRIR = 'Fenrir', // Deep, authoritative (Santa-like)
  CHARON = 'Charon', // Deep, resonant
  ZEPHYR = 'Zephyr', // Softer
  PUCK = 'Puck', // Playful (Elf-like)
  KORE = 'Kore', // Warm (Mrs. Claus like)
}

export type VoiceSpeed = 'slow' | 'normal' | 'fast';

export type VoiceEmotion = 'cheerful' | 'mysterious' | 'formal' | 'whisper';

export interface GeneratedAudio {
  id: string;
  blob: Blob;
  url: string;
  text: string;
  voice: VoiceName;
  timestamp: number;
}

export interface SantaState {
  isGeneratingText: boolean;
  isGeneratingAudio: boolean;
  textInput: string;
  selectedVoice: VoiceName;
  selectedSpeed: VoiceSpeed;
  selectedEmotion: VoiceEmotion;
  childName: string;
  error: string | null;
  history: GeneratedAudio[];
}