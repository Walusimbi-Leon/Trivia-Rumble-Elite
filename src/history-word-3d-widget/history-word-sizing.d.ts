export type HistoryWordSizePreset = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface HistoryWordSizeConfig {
  preset?: HistoryWordSizePreset;
  width?: number | string;
  height?: number | string;
  scale?: number;
}

export interface AppliedHistoryWordSize {
  width: number | string;
  height: number | string;
  scale: number;
  preset: string;
}

export interface HistoryWord3DSizer {
  setPreset(presetName: HistoryWordSizePreset): AppliedHistoryWordSize;
  setDimensions(width: number | string, height?: number | string): AppliedHistoryWordSize;
  setScale(multiplier: number): AppliedHistoryWordSize;
  makeSmaller(step?: number): AppliedHistoryWordSize;
  makeBigger(step?: number): AppliedHistoryWordSize;
  getSize(): AppliedHistoryWordSize;
}

export const HISTORY_WORD_SIZE_PRESETS: Record<
  HistoryWordSizePreset,
  { width: number | string; height: number | string }
>;

export function applyHistoryWord3DSize(
  container: HTMLElement,
  size?: HistoryWordSizePreset | number | HistoryWordSizeConfig,
): AppliedHistoryWordSize;

export function createHistoryWord3DSizer(
  container: HTMLElement,
  initialSize?: HistoryWordSizePreset | number | HistoryWordSizeConfig,
): HistoryWord3DSizer;
