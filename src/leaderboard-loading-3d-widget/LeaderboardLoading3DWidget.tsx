import { useEffect, useRef } from 'react';
import {
  createLeaderboardLoading3DWidget,
  type LeaderboardLoading3DController,
  type LeaderboardLoadingMotionMode,
  type LeaderboardPlayerEntry,
  type LeaderboardScrollState,
} from './leaderboard-loading-3d.js';
import {
  createLeaderboardLoading3DSizer,
  type LeaderboardLoadingSizePreset,
} from './leaderboard-loading-sizing.js';

export interface LeaderboardLoading3DWidgetProps {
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
  sizePreset?: LeaderboardLoadingSizePreset;
  className?: string;
  onScrollChange?: (scroll: LeaderboardScrollState) => void;
  onFooterClick?: () => void;
  onClick?: () => void;
  onContextLost?: (lost: boolean) => void;
  onControllerReady?: (controller: LeaderboardLoading3DController) => void;
}

/**
 * Drop-in React wrapper for the living 3D Holographic Leaderboard widget.
 */
export function LeaderboardLoading3DWidget({
  title = 'Leaderboard',
  loadingText = '',
  playersLabel = '2,006 players',
  liveLabel = '1 live',
  yourRank = '#95',
  yourPoints = '1,832 pts',
  progress = null,
  players,
  initialScrollIndex,
  motionMode = 'stream',
  speed = 1.0,
  intensity = 1.0,
  background = 'transparent',
  showStudioFloor = false,
  enableOrbit = true,
  enableTilt = true,
  enableSoundFeedback = true,
  masterVolume = 70,
  sizePreset,
  className = '',
  onScrollChange,
  onFooterClick,
  onClick,
  onContextLost,
  onControllerReady,
}: LeaderboardLoading3DWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<LeaderboardLoading3DController | null>(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;
  const onFooterClickRef = useRef(onFooterClick);
  onFooterClickRef.current = onFooterClick;
  const onScrollChangeRef = useRef(onScrollChange);
  onScrollChangeRef.current = onScrollChange;
  const onContextLostRef = useRef(onContextLost);
  onContextLostRef.current = onContextLost;
  const onControllerReadyRef = useRef(onControllerReady);
  onControllerReadyRef.current = onControllerReady;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !sizePreset) return;
    const sizer = createLeaderboardLoading3DSizer(el, sizePreset);
    return () => {
      sizer.destroy();
    };
  }, [sizePreset]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let controller: LeaderboardLoading3DController | null = null;
    try {
      controller = createLeaderboardLoading3DWidget(el, {
        title,
        loadingText,
        playersLabel,
        liveLabel,
        yourRank,
        yourPoints,
        progress,
        players,
        initialScrollIndex,
        motionMode,
        speed,
        intensity,
        background,
        showStudioFloor,
        enableOrbit,
        enableTilt,
        enableSoundFeedback,
        masterVolume,
        onScrollChange: (scroll) => onScrollChangeRef.current?.(scroll),
        onFooterClick: () => onFooterClickRef.current?.(),
        onClick: () => onClickRef.current?.(),
        onContextLost: (lost) => onContextLostRef.current?.(lost),
      });
      controllerRef.current = controller;
      onControllerReadyRef.current?.(controller);
    } catch {
      onContextLostRef.current?.(true);
    }

    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
    // Mount once; live updates flow through controller methods below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [background, showStudioFloor, enableOrbit, enableTilt]);

  useEffect(() => {
    controllerRef.current?.setLoadingText(loadingText);
  }, [loadingText]);

  useEffect(() => {
    controllerRef.current?.setPlayersLabel(playersLabel);
  }, [playersLabel]);

  useEffect(() => {
    controllerRef.current?.setLiveLabel(liveLabel);
  }, [liveLabel]);

  useEffect(() => {
    controllerRef.current?.setProgress(progress);
  }, [progress]);

  useEffect(() => {
    controllerRef.current?.setYourRank(yourRank, yourPoints);
  }, [yourRank, yourPoints]);

  useEffect(() => {
    if (players) controllerRef.current?.setPlayers(players);
  }, [players]);

  useEffect(() => {
    controllerRef.current?.setMotionMode(motionMode);
  }, [motionMode]);

  useEffect(() => {
    controllerRef.current?.setSpeed(speed);
  }, [speed]);

  useEffect(() => {
    controllerRef.current?.setIntensity(intensity);
  }, [intensity]);

  useEffect(() => {
    controllerRef.current?.setAudioEnabled(enableSoundFeedback);
  }, [enableSoundFeedback]);

  useEffect(() => {
    controllerRef.current?.setMasterVolume(masterVolume);
  }, [masterVolume]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={
        sizePreset
          ? { position: 'relative' }
          : { width: '100%', height: '100%', position: 'relative' }
      }
      aria-label="Interactive animated 3D Leaderboard display"
    />
  );
}

export default LeaderboardLoading3DWidget;
