import { useEffect, useRef } from 'react';
import {
  createQuestionNumber3DWidget,
  type QuestionNumber3DController,
  type QuestionNumberClickEvent,
  type QuestionNumberMotionMode,
} from './question-number-3d.js';

export interface QuestionNumber3DWidgetProps {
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
  className?: string;
  onClick?: (event: QuestionNumberClickEvent) => void;
  onCharClick?: (char: string, index: number) => void;
  onContextLost?: (lost: boolean) => void;
}

/**
 * Drop-in React wrapper for the living 3D Question & Number emblem ("Question 94054").
 */
export function QuestionNumber3DWidget({
  title = 'Question',
  number = '94054',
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
}: QuestionNumber3DWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<QuestionNumber3DController | null>(null);
  const onClickRef = useRef(onClick);
  const onCharClickRef = useRef(onCharClick);
  const onContextLostRef = useRef(onContextLost);
  onClickRef.current = onClick;
  onCharClickRef.current = onCharClick;
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let controller: QuestionNumber3DController | null = null;
    try {
      controller = createQuestionNumber3DWidget(el, {
      title,
      number,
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
      console.warn('[question-number-3d-widget] WebGL unavailable:', err);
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
    controllerRef.current?.setTitle(title);
  }, [title]);

  useEffect(() => {
    controllerRef.current?.setNumber(number);
  }, [number]);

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
      aria-label="Interactive animated 3D Question Number emblem"
    />
  );
}

export default QuestionNumber3DWidget;
