export type QuestionNumberMotionMode = 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt';

export interface QuestionNumberClickEvent {
  char: string | null;
  index: number | null;
}

export interface QuestionNumber3DOptions {
  title?: string;
  number?: string;
  motionMode?: QuestionNumberMotionMode;
  speed?: number;
  intensity?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableInteractive?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  onClick?: (event: QuestionNumberClickEvent) => void;
  onCharClick?: (char: string, index: number) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface QuestionNumber3DController {
  setTitle(title: string): void;
  setNumber(number: string): void;
  setMotionMode(mode: QuestionNumberMotionMode): void;
  setSpeed(speed: number): void;
  setIntensity(intensity: number): void;
  setAudioEnabled(enabled: boolean): void;
  setMasterVolume(percent: number): void;
  pulse(charIndex?: number): void;
  resetCamera(): void;
  destroy(): void;
}

export const QUESTION_NUMBER_MOTION_MODES: QuestionNumberMotionMode[];

export function createQuestionNumber3DWidget(
  container: HTMLElement,
  options?: QuestionNumber3DOptions,
): QuestionNumber3DController;
