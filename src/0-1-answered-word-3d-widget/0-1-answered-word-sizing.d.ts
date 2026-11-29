export type AnsweredWordSizePreset = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface AnsweredWordSizeConfig {
  preset?: AnsweredWordSizePreset;
  width?: number | string;
  height?: number | string;
  scale?: number;
}

export interface AppliedAnsweredWordSize {
  width: number | string;
  height: number | string;
  scale: number;
  preset: string;
}

export interface AnsweredWord3DSizer {
  setPreset(presetName: AnsweredWordSizePreset): AppliedAnsweredWordSize;
  setDimensions(width: number | string, height?: number | string): AppliedAnsweredWordSize;
  setScale(multiplier: number): AppliedAnsweredWordSize;
  makeSmaller(step?: number): AppliedAnsweredWordSize;
  makeBigger(step?: number): AppliedAnsweredWordSize;
  getSize(): AppliedAnsweredWordSize;
}

export const ANSWERED_WORD_SIZE_PRESETS: Record<
  AnsweredWordSizePreset,
  { width: number | string; height: number | string }
>;

export function applyAnsweredWord3DSize(
  container: HTMLElement,
  size?: AnsweredWordSizePreset | number | AnsweredWordSizeConfig,
): AppliedAnsweredWordSize;

export function createAnsweredWord3DSizer(
  container: HTMLElement,
  initialSize?: AnsweredWordSizePreset | number | AnsweredWordSizeConfig,
): AnsweredWord3DSizer;
