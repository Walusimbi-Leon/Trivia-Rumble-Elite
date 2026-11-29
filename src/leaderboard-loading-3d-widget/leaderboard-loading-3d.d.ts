export type LeaderboardLoadingMotionMode = 'stream' | 'scan' | 'pulse' | 'orbit' | 'tilt';

export interface LeaderboardPlayerEntry {
  rank: number | string;
  name: string;
  badge?: string;
  platform?: 'discord' | 'globe';
  score: string;
  avatarType?: string;
  color?: string;
  isMe?: boolean;
  isOffline?: boolean;
}

export interface LeaderboardScrollState {
  offset: number;
  maxScroll: number;
  ratio: number;
}

export interface LeaderboardLoading3DOptions {
  title?: string;
  loadingText?: string;
  playersLabel?: string;
  liveLabel?: string;
  yourRank?: string;
  yourPoints?: string;
  progress?: number | null;
  players?: LeaderboardPlayerEntry[];
  initialScrollIndex?: number;
  motionMode?: LeaderboardLoadingMotionMode;
  speed?: number;
  intensity?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableTilt?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  onScrollChange?: (scroll: LeaderboardScrollState) => void;
  onFooterClick?: () => void;
  onClick?: () => void;
  onContextLost?: (lost: boolean) => void;
}

export interface LeaderboardLoading3DController {
  setLoadingText(text: string): void;
  setPlayersLabel(label: string): void;
  setLiveLabel(label: string): void;
  setProgress(pct: number | null): void;
  setYourRank(rank?: string, points?: string): void;
  setPlayers(players: LeaderboardPlayerEntry[]): void;
  setScroll(offset: number): void;
  setScrollRatio(ratio: number): void;
  scrollBy(delta: number): void;
  scrollToIndex(index: number, immediate?: boolean): void;
  getScrollState(): LeaderboardScrollState;
  setMotionMode(mode: LeaderboardLoadingMotionMode): void;
  setSpeed(speed: number): void;
  setIntensity(intensity: number): void;
  setAudioEnabled(enabled: boolean): void;
  setMasterVolume(percent: number): void;
  pulse(): void;
  resetCamera(): void;
  destroy(): void;
}

export const LEADERBOARD_LOADING_MOTION_MODES: LeaderboardLoadingMotionMode[];

export function createLeaderboardLoading3DWidget(
  container: HTMLElement,
  options?: LeaderboardLoading3DOptions,
): LeaderboardLoading3DController;
