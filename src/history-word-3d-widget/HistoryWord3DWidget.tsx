import { useEffect, useRef } from 'react';
import {
  createHistoryWord3DWidget,
  type HistoryWord3DController,
  type HistoryWordClickEvent,
  type HistoryWordMotionMode,
} from './history-word-3d.js';

export interface HistoryWord3DWidgetProps {
  word?: string;
  motionMode?: HistoryWordMotionMode;
  speed?: number;
  intensity?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableInteractive?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  className?: string;
  onClick?: (event: HistoryWordClickEvent) => void;
  onCharClick?: (char: string, index: number) => void;
  onContextLost?: (lost: boolean) => void;
}

/**
 * Drop-in React wrapper for the living 3D "History" word emblem.
 */
export function HistoryWord3DWidget({
  word = 'History',
  motionMode = 'nebula',
  speed = 1.0,
  intensity = 1.0,
  background = 'transparent',
  showStudioFloor = false,
  enableOrbit = true,
  enableInteractive = true,
  enableSoundFeedback = true,
  masterVolume = 70,
  className = '',
  onClick,
  onCharClick,
  onContextLost,
}: HistoryWord3DWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HistoryWord3DController | null>(null);
  const onClickRef = useRef(onClick);
  const onCharClickRef = useRef(onCharClick);
  const onContextLostRef = useRef(onContextLost);
  onClickRef.current = onClick;
  onCharClickRef.current = onCharClick;
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let controller: HistoryWord3DController | null = null;
    try {
      controller = createHistoryWord3DWidget(el, {
      word,
      motionMode,
      speed,
      intensity,
      background,
      showStudioFloor,
      enableOrbit,
      enableInteractive,
      enableSoundFeedback,
      masterVolume,
        onClick: (ev) => onClickRef.current?.(ev),
        onCharClick: (ch, idx) => onCharClickRef.current?.(ch, idx),
        onContextLost: (lost) => onContextLostRef.current?.(lost),
      });
      controllerRef.current = controller;
    } catch (err) {
      console.warn('[history-word-3d-widget] WebGL unavailable:', err);
      onContextLostRef.current?.(true);
    }

    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
    // Mount once; live updates happen via controller methods below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [background, showStudioFloor, enableOrbit, enableInteractive]);

  useEffect(() => {
    controllerRef.current?.setWord(word);
  }, [word]);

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
      style={{ width: '100%', height: '100%', position: 'relative' }}
      aria-label="Interactive animated 3D History word emblem"
    />
  );
}

export default HistoryWord3DWidget;
