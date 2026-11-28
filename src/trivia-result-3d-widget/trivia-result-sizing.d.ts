export type TriviaSizePreset = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type TriviaSizeInput =
  | TriviaSizePreset
  | number
  | {
      preset?: TriviaSizePreset;
      width?: number | string;
      height?: number | string;
      scale?: number;
    };

export interface TriviaAppliedSize {
  width: number | string;
  height: number | string;
  scale: number;
  preset: string;
}

export interface TriviaResult3DSizer {
  setPreset: (presetName: TriviaSizePreset) => TriviaAppliedSize;
  setDimensions: (width: number | string, height?: number | string) => TriviaAppliedSize;
  setScale: (multiplier: number) => TriviaAppliedSize;
  makeSmaller: (step?: number) => TriviaAppliedSize;
  makeBigger: (step?: number) => TriviaAppliedSize;
  getSize: () => TriviaAppliedSize;
}

export const TRIVIA_SIZE_PRESETS: Record<TriviaSizePreset, { width: number | string; height: number | string }>;

export function applyTriviaResult3DSize(container: HTMLElement, size?: TriviaSizeInput): TriviaAppliedSize;

export function createTriviaResult3DSizer(container: HTMLElement, initialSize?: TriviaSizeInput): TriviaResult3DSizer;
