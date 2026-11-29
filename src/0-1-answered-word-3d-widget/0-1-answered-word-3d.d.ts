export type AnsweredWordMotionMode = 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt';

export interface AnsweredWordClickEvent {
  char: string | null;
  index: number | null;
}

export interface AnsweredWord3DOptions {
  word?: string;
  motionMode?: AnsweredWordMotionMode;
  speed?: number;
  intensity?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableInteractive?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  onClick?: (event: AnsweredWordClickEvent) => void;
  onCharClick?: (char: string, index: number) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface AnsweredWord3DController {
  setWord(word: string): void;
  setMotionMode(mode: AnsweredWordMotionMode): void;
  setSpeed(speed: number): void;
  setIntensity(intensity: number): void;
  setAudioEnabled(enabled: boolean): void;
  setMasterVolume(percent: number): void;
  pulse(charIndex?: number): void;
  resetCamera(): void;
  destroy(): void;
}

export const ANSWERED_WORD_MOTION_MODES: AnsweredWordMotionMode[];

export function createAnsweredWord3DWidget(
  container: HTMLElement,
  options?: AnsweredWord3DOptions,
): AnsweredWord3DController;
