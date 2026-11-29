export type QuestionNumberSizePreset = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface QuestionNumberSizeConfig {
  preset?: QuestionNumberSizePreset;
  width?: number | string;
  height?: number | string;
  scale?: number;
}

export interface AppliedQuestionNumberSize {
  width: number | string;
  height: number | string;
  scale: number;
  preset: string;
}

export interface QuestionNumber3DSizer {
  setPreset(presetName: QuestionNumberSizePreset): AppliedQuestionNumberSize;
  setDimensions(width: number | string, height?: number | string): AppliedQuestionNumberSize;
  setScale(multiplier: number): AppliedQuestionNumberSize;
  makeSmaller(step?: number): AppliedQuestionNumberSize;
  makeBigger(step?: number): AppliedQuestionNumberSize;
  getSize(): AppliedQuestionNumberSize;
}

export const QUESTION_NUMBER_SIZE_PRESETS: Record<
  QuestionNumberSizePreset,
  { width: number | string; height: number | string }
>;

export function applyQuestionNumber3DSize(
  container: HTMLElement,
  size?: QuestionNumberSizePreset | number | QuestionNumberSizeConfig,
): AppliedQuestionNumberSize;

export function createQuestionNumber3DSizer(
  container: HTMLElement,
  initialSize?: QuestionNumberSizePreset | number | QuestionNumberSizeConfig,
): QuestionNumber3DSizer;
