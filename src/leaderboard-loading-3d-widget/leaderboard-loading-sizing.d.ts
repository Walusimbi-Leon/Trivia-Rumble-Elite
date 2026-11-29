export type LeaderboardLoadingSizePreset =
  | 'auto'
  | 'phone-portrait'
  | 'tablet'
  | 'desktop-full'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | 'full';

export interface LeaderboardLoadingSizeConfig {
  preset?: LeaderboardLoadingSizePreset;
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  aspectRatio?: string;
  scale?: number;
}

export interface AppliedLeaderboardLoadingSize {
  width: number | string;
  height: number | string;
  scale: number;
  preset: string;
  resolvedDevice: 'phone-portrait' | 'tablet' | 'desktop-full';
}

export interface LeaderboardLoading3DSizer {
  setPreset(presetName: LeaderboardLoadingSizePreset): AppliedLeaderboardLoadingSize;
  setDimensions(width: number | string, height?: number | string): AppliedLeaderboardLoadingSize;
  setScale(multiplier: number): AppliedLeaderboardLoadingSize;
  makeSmaller(step?: number): AppliedLeaderboardLoadingSize;
  makeBigger(step?: number): AppliedLeaderboardLoadingSize;
  getSize(): AppliedLeaderboardLoadingSize;
  destroy(): void;
}

export const LEADERBOARD_LOADING_SIZE_PRESETS: Record<
  Exclude<LeaderboardLoadingSizePreset, 'auto'>,
  {
    width: number | string;
    height: number | string;
    maxWidth?: string;
    maxHeight?: string;
    aspectRatio?: string;
  }
>;

export function resolveLeaderboardDevicePreset(
  container?: HTMLElement | null,
): 'phone-portrait' | 'tablet' | 'desktop-full';

export function applyLeaderboardLoading3DSize(
  container: HTMLElement,
  size?: LeaderboardLoadingSizePreset | number | LeaderboardLoadingSizeConfig,
): AppliedLeaderboardLoadingSize;

export function createLeaderboardLoading3DSizer(
  container: HTMLElement,
  initialSize?: LeaderboardLoadingSizePreset | number | LeaderboardLoadingSizeConfig,
): LeaderboardLoading3DSizer;
