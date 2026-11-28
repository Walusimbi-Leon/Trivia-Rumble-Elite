import { useEffect, useRef } from 'react';
import {
  createTriviaResult3DWidget,
  type TriviaEntranceMotion,
  type TriviaResult3DController,
  type TriviaResultPayload,
  type TriviaResultStatus,
} from './trivia-result-3d.js';

export interface TriviaResult3DWidgetProps {
  /** Primary status: 'correct' | 'wrong' | 'timeout'. Falls back to isTimeout / isCorrect if omitted. */
  status?: TriviaResultStatus;
  /** True -> Green 3D Correct plaque (+Points); False -> Red 3D Incorrect plaque */
  isCorrect?: boolean;
  /** True -> Amber/Gold 3D Time's Up plaque showing the correct answer */
  isTimeout?: boolean;
  /** Points earned when correct (e.g. 150 or "+150 Points") */
  points?: number | string;
  pointsLabel?: string;
  /** Revealed right answer when wrong or timed out */
  correctAnswer?: string;
  incorrectPrefix?: string;
  timeoutPrefix?: string;
  subCaption?: string;
  customText?: string;
  /** Change this key whenever a new question result arrives to re-trigger the pop-out/zoom-out motion */
  resultKey?: string | number;
  visible?: boolean;
  entranceMotion?: TriviaEntranceMotion;
  speed?: number;
  background?: string | 'transparent';
  showStudioFloor?: boolean;
  enableOrbit?: boolean;
  enableSoundFeedback?: boolean;
  masterVolume?: number;
  className?: string;
  onClick?: (state: TriviaResultPayload) => void;
  onContextLost?: (lost: boolean) => void;
}

/**
 * Drop-in React component for the living 3D Trivia Result Plaque (Correct / Incorrect / Time's Up).
 */
export function TriviaResult3DWidget({
  status,
  isCorrect = true,
  isTimeout = false,
  points = 150,
  pointsLabel = 'Points',
  correctAnswer = 'Jupiter',
  incorrectPrefix = 'Incorrect! The right answer was:',
  timeoutPrefix = "Time's Up! Correct Answer Was:",
  subCaption = '',
  customText = '',
  resultKey,
  visible = true,
  entranceMotion = 'popOut',
  speed = 1.0,
  background = 'transparent',
  showStudioFloor = false,
  enableOrbit = false,
  enableSoundFeedback = false,
  masterVolume = 70,
  className = '',
  onClick,
  onContextLost,
}: TriviaResult3DWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<TriviaResult3DController | null>(null);
  const onClickRef = useRef(onClick);
  const onContextLostRef = useRef(onContextLost);
  onClickRef.current = onClick;
  onContextLostRef.current = onContextLost;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let controller: TriviaResult3DController | null = null;
    try {
      controller = createTriviaResult3DWidget(el, {
        status,
        isCorrect,
        isTimeout,
        points,
        pointsLabel,
        correctAnswer,
        incorrectPrefix,
        timeoutPrefix,
        subCaption,
        customText,
        visible,
        entranceMotion,
        speed,
        background,
        showStudioFloor,
        enableOrbit,
        enableSoundFeedback,
        masterVolume,
        onClick: (payload) => onClickRef.current?.(payload),
        onContextLost: (lost) => onContextLostRef.current?.(lost),
      });
      controllerRef.current = controller;
    } catch (err) {
      console.warn('[TriviaResult3DWidget] WebGL unavailable:', err);
      onContextLostRef.current?.(true);
    }

    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
    // Mount once; dynamic updates happen via controller methods below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [background, showStudioFloor, enableOrbit]);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    if (!visible) {
      ctrl.hide();
      return;
    }
    ctrl.showResult({
      status,
      isCorrect,
      isTimeout,
      points,
      pointsLabel,
      correctAnswer,
      incorrectPrefix,
      timeoutPrefix,
      subCaption,
      customText,
      entranceMotion,
    });
  }, [
    visible,
    status,
    isCorrect,
    isTimeout,
    points,
    pointsLabel,
    correctAnswer,
    incorrectPrefix,
    timeoutPrefix,
    subCaption,
    customText,
    entranceMotion,
    resultKey,
  ]);

  useEffect(() => {
    controllerRef.current?.setSpeed(speed);
  }, [speed]);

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
      aria-live="polite"
    />
  );
}

export default TriviaResult3DWidget;
