export type HistoryWordMotionMode = 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt';

export interface HistoryWordClickEvent {
  char: string | null;
  index: number | null;
}

export interface HistoryWord3DOptions {
  word?: string;
  motionMode?: HistoryWordMotionMode;
  speed?: number;
  intensity?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableInteractive?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  onClick?: (event: HistoryWordClickEvent) => void;
  onCharClick?: (char: string, index: number) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface HistoryWord3DController {
  setWord(word: string): void;
  setMotionMode(mode: HistoryWordMotionMode): void;
  setSpeed(speed: number): void;
  setIntensity(intensity: number): void;
  setAudioEnabled(enabled: boolean): void;
  setMasterVolume(percent: number): void;
  pulse(charIndex?: number): void;
  resetCamera(): void;
  destroy(): void;
}

export const HISTORY_WORD_MOTION_MODES: HistoryWordMotionMode[];

export function createHistoryWord3DWidget(
  container: HTMLElement,
  options?: HistoryWord3DOptions,
): HistoryWord3DController;
