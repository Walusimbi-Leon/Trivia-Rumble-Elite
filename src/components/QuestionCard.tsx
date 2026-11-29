import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CurrentSlotInfo } from '../types';
import { TriviaChallenge3DWidget } from '../trivia-challenge-3d-widget/TriviaChallenge3DWidget';
import { applyTriviaChallenge3DSize } from '../trivia-challenge-3d-widget/trivia-challenge-sizing.js';
import { ZoomControls3DWidget } from '../zoom-controls-3d-widget/ZoomControls3DWidget';
import { applyZoomControls3DSize } from '../zoom-controls-3d-widget/zoom-controls-sizing.js';
import { TriviaResult3DWidget } from '../trivia-result-3d-widget/TriviaResult3DWidget';
import { applyTriviaResult3DSize } from '../trivia-result-3d-widget/trivia-result-sizing.js';
import { QuestionNumber3DWidget } from '../question-number-3d-widget/QuestionNumber3DWidget';
import { applyQuestionNumber3DSize } from '../question-number-3d-widget/question-number-sizing.js';
import { HistoryWord3DWidget } from '../history-word-3d-widget/HistoryWord3DWidget';
import { applyHistoryWord3DSize } from '../history-word-3d-widget/history-word-sizing.js';
import { AnsweredWord3DWidget } from '../0-1-answered-word-3d-widget/AnsweredWord3DWidget';
import { applyAnsweredWord3DSize } from '../0-1-answered-word-3d-widget/0-1-answered-word-sizing.js';
import type { TriviaChallenge3DController } from '../trivia-challenge-3d-widget/trivia-challenge-3d';
import type { TriviaResultStatus } from '../trivia-result-3d-widget/trivia-result-3d';

interface QuestionCardProps {
  slotInfo: CurrentSlotInfo;
  clockOffset: number;
  totalDurationMs: number;
  myAnswer: number | null;
  hasAnswered: boolean;
  revealed: boolean;
  lastGain: number;
  answeredCount: number;
  liveCount: number;
  introActive?: boolean;
  onSelectOption: (index: number) => void;
  onTimeUp?: () => void;
  onReady?: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  slotInfo,
  clockOffset,
  totalDurationMs,
  myAnswer,
  hasAnswered,
  revealed,
  lastGain,
  answeredCount,
  liveCount,
  introActive = false,
  onSelectOption,
  onTimeUp,
  onReady,
}) => {
  const { question } = slotInfo;
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const slotContainerRef = useRef<HTMLDivElement | null>(null);
  const zoomSlotRef = useRef<HTMLDivElement | null>(null);
  const resultSlotRef = useRef<HTMLDivElement | null>(null);
  const qNumSlotRef = useRef<HTMLDivElement | null>(null);
  const catSlotRef = useRef<HTMLDivElement | null>(null);
  const ansSlotRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<TriviaChallenge3DController | null>(null);
  const timeUpFiredRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);
  const onSelectOptionRef = useRef(onSelectOption);
  onTimeUpRef.current = onTimeUp;
  onSelectOptionRef.current = onSelectOption;
  const onReadyRef = useRef(onReady);
  const introActiveRef = useRef(introActive);
  onReadyRef.current = onReady;
  introActiveRef.current = introActive;

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [zoomWebglLost, setZoomWebglLost] = useState(false);
  const [resultWebglLost, setResultWebglLost] = useState(false);
  const [qNumWebglLost, setQNumWebglLost] = useState(false);
  const [catWebglLost, setCatWebglLost] = useState(false);
  const [ansWebglLost, setAnsWebglLost] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);

  // Show the 3D Trivia Result widget for 3 seconds on reveal, then fade it away
  useEffect(() => {
    if (!revealed) {
      setResultVisible(false);
      return;
    }
    setResultVisible(true);
    const hideTimer = window.setTimeout(() => {
      setResultVisible(false);
    }, 3000);
    return () => window.clearTimeout(hideTimer);
  }, [revealed, slotInfo.slot]);

  const [fallbackRemainingSecs, setFallbackRemainingSecs] = useState(() =>
    Math.max(0, Math.ceil((slotInfo.slotEnd - (Date.now() + clockOffset)) / 1000))
  );

  const initialRemainingSeconds = Math.max(
    0,
    (slotInfo.slotEnd - (Date.now() + clockOffset)) / 1000
  );
  const maxTimerSeconds = Math.max(1, totalDurationMs / 1000);

  // Sync all 3D widgets responsively using their dedicated sizing helpers
  useEffect(() => {
    const wrapper = stageWrapperRef.current;
    if (!wrapper) return;

    const updateSizes = () => {
      const availW = Math.max(240, Math.floor(wrapper.clientWidth));
      const monW = Math.min(availW, 760);
      const monH = Math.max(210, Math.round(monW * 0.625));
      if (slotContainerRef.current) {
        applyTriviaChallenge3DSize(slotContainerRef.current, { width: monW, height: monH });
      }
      if (resultSlotRef.current) {
        const resW = Math.round(Math.min(264, Math.max(196, monW * 0.38)));
        const resH = Math.max(124, Math.round(resW * 0.65));
        applyTriviaResult3DSize(resultSlotRef.current, { width: resW, height: resH });
      }
      if (zoomSlotRef.current) {
        const zoomW = Math.min(availW, 196);
        const zoomH = Math.max(46, Math.round(zoomW * 0.285));
        applyZoomControls3DSize(zoomSlotRef.current, { width: zoomW, height: zoomH });
      }

      const isWide = availW >= 540;
      const badgeH = isWide ? 40 : 34;
      const qNumW = isWide
        ? Math.round(Math.min(230, availW * 0.3))
        : Math.round(Math.min(210, Math.max(150, availW * 0.47)));
      const catW = isWide
        ? Math.round(Math.min(264, availW * 0.36))
        : Math.round(Math.min(264, Math.max(185, availW * 0.68)));
      const ansW = isWide
        ? Math.round(Math.min(216, availW * 0.28))
        : Math.round(Math.min(200, Math.max(145, availW * 0.45)));

      if (qNumSlotRef.current) {
        applyQuestionNumber3DSize(qNumSlotRef.current, { width: qNumW, height: badgeH });
      }
      if (catSlotRef.current) {
        applyHistoryWord3DSize(catSlotRef.current, { width: catW, height: badgeH });
      }
      if (ansSlotRef.current) {
        applyAnsweredWord3DSize(ansSlotRef.current, { width: ansW, height: badgeH });
      }
    };

    updateSizes();
    const ro = new ResizeObserver(updateSizes);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [question.category]);

  // Synchronize the 3D monitor timer directly to the server-calibrated slot deadline
  useEffect(() => {
    timeUpFiredRef.current = false;
    let rafId = 0;

    const tick = () => {
      const currentNow = Date.now() + clockOffset;
      const remainingMs = Math.max(0, slotInfo.slotEnd - currentNow);
      const remainingSec = remainingMs / 1000;
      const maxSec = Math.max(1, totalDurationMs / 1000);

      controllerRef.current?.setTimer(remainingSec, maxSec);

      if (webglUnavailable) {
        setFallbackRemainingSecs(Math.ceil(remainingSec));
      }

      if (!introActiveRef.current && remainingMs <= 0 && !timeUpFiredRef.current) {
        timeUpFiredRef.current = true;
        onTimeUpRef.current?.();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [slotInfo.slotStart, slotInfo.slotEnd, totalDurationMs, clockOffset, webglUnavailable]);

  // Keyboard shortcuts (A/B/C/D or 1/2/3/4) for fast accessible answering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (hasAnswered || introActiveRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const key = e.key.toUpperCase();
      const map: Record<string, number> = {
        A: 0, '1': 0,
        B: 1, '2': 1,
        C: 2, '3': 2,
        D: 3, '4': 3,
      };
      if (key in map) {
        e.preventDefault();
        onSelectOptionRef.current(map[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasAnswered]);

  const handleWidgetSelect = useCallback((ev: { index: number | null }) => {
    if (typeof ev.index === 'number' && ev.index >= 0 && ev.index <= 3) {
      onSelectOptionRef.current(ev.index);
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    controllerRef.current?.zoomIn(0.55);
  }, []);

  const handleZoomOut = useCallback(() => {
    controllerRef.current?.zoomOut(0.55);
  }, []);

  const letters = ['A', 'B', 'C', 'D'];
  const isCorrectAnswer = myAnswer === question.correctAnswer;
  const isTimeoutAnswer = myAnswer === -1;
  const resultStatus: TriviaResultStatus = isCorrectAnswer
    ? 'correct'
    : isTimeoutAnswer
    ? 'timeout'
    : 'wrong';
  const correctAnswerText = question.options[question.correctAnswer] || '...';
  const displayCategory = question.category ? question.category.split(":")[0].trim() : "";
  const answeredLabel = `${answeredCount}/${Math.max(1, liveCount)} Answered`;

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Compact Transparent Non-Interactive 3D Metadata Header (Question #, Category, Answered Count) */}
      <div className="w-full max-w-[760px] mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1 px-1">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0">
          {!qNumWebglLost ? (
            <div
              ref={qNumSlotRef}
              className="pointer-events-none select-none overflow-hidden shrink-0 bg-transparent"
              style={{ width: '230px', height: '40px' }}
              aria-label={`Question ${slotInfo.index}`}
            >
              <QuestionNumber3DWidget
                title="Question"
                number={String(slotInfo.index)}
                motionMode="nebula"
                speed={1.0}
                intensity={1.0}
                background="transparent"
                showStudioFloor={false}
                enableOrbit={false}
                enableInteractive={false}
                enableSoundFeedback={false}
                onContextLost={(lost) => setQNumWebglLost(lost)}
              />
            </div>
          ) : (
            <span className="text-white text-xs sm:text-sm font-extrabold tracking-wide whitespace-nowrap">
              Question {slotInfo.index}
            </span>
          )}

          {displayCategory ? (
            !catWebglLost ? (
              <div
                ref={catSlotRef}
                className="pointer-events-none select-none overflow-hidden shrink-0 bg-transparent"
                style={{ width: '264px', height: '40px' }}
                aria-label={displayCategory}
              >
                <HistoryWord3DWidget
                  word={displayCategory}
                  motionMode="nebula"
                  speed={1.0}
                  intensity={1.0}
                  background="transparent"
                  showStudioFloor={false}
                  enableOrbit={false}
                  enableInteractive={false}
                  enableSoundFeedback={false}
                  onContextLost={(lost) => setCatWebglLost(lost)}
                />
              </div>
            ) : (
              <span className="text-[#9aa0c0] text-xs sm:text-sm font-semibold truncate">
                {displayCategory}
              </span>
            )
          ) : null}
        </div>

        {!ansWebglLost ? (
          <div
            ref={ansSlotRef}
            className="pointer-events-none select-none overflow-hidden shrink-0 bg-transparent"
            style={{ width: '216px', height: '40px' }}
            aria-label={answeredLabel}
          >
            <AnsweredWord3DWidget
              word={answeredLabel}
              motionMode="nebula"
              speed={1.0}
              intensity={1.0}
              background="transparent"
              showStudioFloor={false}
              enableOrbit={false}
              enableInteractive={false}
              enableSoundFeedback={false}
              onContextLost={(lost) => setAnsWebglLost(lost)}
            />
          </div>
        ) : (
          <span className="text-xs sm:text-sm font-bold text-[#00f5ff] tabular-nums whitespace-nowrap shrink-0">
            {answeredCount}/{Math.max(1, liveCount)} answered
          </span>
        )}
      </div>

      {/* 3D Trivia Challenge Monitor + Compact 3D Result Pop-Up */}
      <div ref={stageWrapperRef} className="w-full flex flex-col items-center gap-2.5">
        {!webglUnavailable ? (
          <div className="relative flex items-center justify-center">
            <div
              ref={slotContainerRef}
              className="rounded-2xl overflow-hidden border border-[#38bdf8]/20 bg-[#060918]/70 shadow-[0_18px_50px_rgba(6,10,30,0.65)]"
              style={{ width: '100%', height: '420px' }}
            >
              <TriviaChallenge3DWidget
                question={question.question}
                options={question.options}
                correctIndex={question.correctAnswer}
                selectedOption={myAnswer}
                timerSeconds={initialRemainingSeconds}
                maxTimerSeconds={maxTimerSeconds}
                timerRunning={false}
                locked={hasAnswered}
                motionMode="float"
                background="transparent"
                showStudioFloor={false}
                enableOrbit={true}
                enableRotate={false}
                enableSoundFeedback={!introActive}
                onSelectOption={handleWidgetSelect}
                onContextLost={(lost) => {
                  setWebglUnavailable(lost);
                  if (lost) onReadyRef.current?.();
                }}
                onControllerReady={(ctrl) => {
                  controllerRef.current = ctrl;
                  requestAnimationFrame(() => onReadyRef.current?.());
                }}
              />
            </div>

            {/* Compact 3D Result Plaque popping up for 3 seconds then fading out */}
            {!resultWebglLost && (
              <div
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                aria-hidden={!resultVisible}
              >
                <div
                  ref={resultSlotRef}
                  className={`pointer-events-none transition-opacity duration-500 ease-out drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)] ${
                    resultVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ width: '264px', height: '172px' }}
                >
                  <TriviaResult3DWidget
                    status={resultStatus}
                    isCorrect={isCorrectAnswer}
                    isTimeout={isTimeoutAnswer}
                    points={lastGain}
                    pointsLabel="Points"
                    correctAnswer={correctAnswerText}
                    incorrectPrefix="Incorrect! Correct answer:"
                    timeoutPrefix="Time's Up! Correct Answer Was:"
                    subCaption={
                      isCorrectAnswer
                        ? 'Score added to your round total'
                        : isTimeoutAnswer
                        ? 'Next question incoming'
                        : 'Better luck next round'
                    }
                    resultKey={`${slotInfo.slot}-${myAnswer}-${revealed}`}
                    visible={resultVisible}
                    entranceMotion="popOut"
                    speed={1.0}
                    background="transparent"
                    showStudioFloor={false}
                    enableOrbit={false}
                    enableSoundFeedback={!introActive && revealed && resultVisible}
                    onContextLost={(lost) => setResultWebglLost(lost)}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Graceful 2D Fallback if WebGL context is unavailable */
          <div className="w-full rounded-2xl bg-[#0c051f] border border-[#38bdf8]/35 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#7dd3fc] font-mono tabular-nums">
              <span>Interactive 3D fallback view</span>
              <span>{fallbackRemainingSecs}s</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug text-center">
              {question.question}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {question.options.map((option, idx) => {
                const isCorrect = revealed && idx === question.correctAnswer;
                const isWrong = revealed && idx === myAnswer && idx !== question.correctAnswer;
                return (
                  <button
                    key={idx}
                    onClick={() => onSelectOption(idx)}
                    disabled={hasAnswered}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm font-semibold text-left transition-colors ${
                      isCorrect
                        ? 'border-[#2ecc71] bg-[#2ecc71]/20 text-white'
                        : isWrong
                        ? 'border-[#ff4d6d] bg-[#ff4d6d]/20 text-white'
                        : 'border-[#2a2e4a] bg-[#191c2e] text-[#eef0ff] hover:border-[#38bdf8]'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-[#262b47] flex items-center justify-center text-xs font-black shrink-0">
                      {letters[idx]}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Graceful 2D Outcome Banner ONLY when 3D WebGL is unavailable */}
        {revealed && resultVisible && (webglUnavailable || resultWebglLost) && (
          <div
            className={`w-full p-3 sm:p-3.5 rounded-xl text-center font-bold text-sm border transition-all ${
              isCorrectAnswer
                ? 'bg-[#2ecc71]/15 border-[#2ecc71]/70 text-[#6ee7b7]'
                : isTimeoutAnswer
                ? 'bg-[#f59e0b]/15 border-[#fbbf24]/70 text-[#fde68a]'
                : 'bg-[#ff4d6d]/15 border-[#ff4d6d]/70 text-[#fda4af]'
            }`}
          >
            {isCorrectAnswer ? (
              <span className="tabular-nums">Correct! +{lastGain} points</span>
            ) : isTimeoutAnswer ? (
              <span>
                Time&apos;s Up! Correct Answer Was:{' '}
                <strong className="text-white underline decoration-[#fbbf24]">
                  {correctAnswerText}
                </strong>
              </span>
            ) : (
              <span>
                Incorrect! Correct answer:{' '}
                <strong className="text-white underline decoration-[#38bdf8]">
                  {correctAnswerText}
                </strong>
              </span>
            )}
          </div>
        )}

        {/* 3D Zoom In & Zoom Out Controls replacing the bottom control buttons */}
        {!webglUnavailable && (
          <div className="flex flex-col items-center gap-1 pt-0.5">
            {!zoomWebglLost ? (
              <div
                ref={zoomSlotRef}
                className="rounded-xl overflow-hidden border border-[#38bdf8]/20 bg-[#080d22]/85"
                style={{ width: '196px', height: '56px' }}
              >
                <ZoomControls3DWidget
                  initialZoom={100}
                  minZoom={50}
                  maxZoom={200}
                  step={15}
                  motionMode="float"
                  background="transparent"
                  showStudioFloor={false}
                  enableOrbit={false}
                  enableSoundFeedback={!introActive}
                  onZoomIn={handleZoomIn}
                  onZoomOut={handleZoomOut}
                  onContextLost={(lost) => setZoomWebglLost(lost)}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="px-3.5 py-2 rounded-lg bg-[#160f35] border border-[#38bdf8]/40 text-xs font-bold text-[#7dd3fc] hover:text-white cursor-pointer"
                >
                  Zoom In
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="px-3.5 py-2 rounded-lg bg-[#160f35] border border-[#38bdf8]/40 text-xs font-bold text-[#7dd3fc] hover:text-white cursor-pointer"
                >
                  Zoom Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
