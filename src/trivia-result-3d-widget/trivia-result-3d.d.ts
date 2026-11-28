export type TriviaEntranceMotion = 'popOut' | 'zoomOut' | 'flipIn' | 'dropBounce';
export type TriviaResultStatus = 'correct' | 'wrong' | 'timeout';

export interface TriviaResultPayload {
  status?: TriviaResultStatus;
  isCorrect?: boolean;
  isTimeout?: boolean;
  points?: number | string;
  pointsLabel?: string;
  correctAnswer?: string;
  incorrectPrefix?: string;
  timeoutPrefix?: string;
  subCaption?: string;
  customText?: string;
  entranceMotion?: TriviaEntranceMotion;
  playSound?: boolean;
}

export interface TriviaResult3DOptions extends TriviaResultPayload {
  speed?: number;
  background?: string;
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  visible?: boolean;
  onClick?: (state: TriviaResultPayload) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface TriviaResult3DController {
  showResult: (result: TriviaResultPayload) => void;
  hide: () => void;
  replayEntrance: (motion?: TriviaEntranceMotion) => void;
  setEntranceMotion: (motion: TriviaEntranceMotion) => void;
  setSpeed: (speed: number) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setMasterVolume: (percent: number) => void;
  resetCamera: () => void;
  destroy: () => void;
}

export function formatTriviaPointsText(points?: number | string, pointsLabel?: string): string;

export function createTriviaResult3DWidget(
  container: HTMLElement,
  options?: TriviaResult3DOptions,
): TriviaResult3DController;
