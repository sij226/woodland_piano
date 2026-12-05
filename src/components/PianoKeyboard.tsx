import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pianoSynth } from '../audio/pianoSynth';
import {
  BLACK_KEYS,
  KEY_BY_ID,
  KEY_BY_SHORTCUT,
  PianoKey,
  WHITE_KEYS,
} from '../data/pianoNotes';

interface PianoKeyboardProps {
  showKeyLetters: boolean;
  showBlackKeyLabels: boolean;
  targetKeyIds?: string[];
  theoryKeyIds?: string[];
  theoryKeyLabels?: Record<string, string>;
  demoActiveKeyIds?: string[];
  wrongKeyId?: string | null;
  onNotePress?: (key: PianoKey) => void;
  onActiveKeysChange?: (activeNoteIds: string[]) => void;
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  showKeyLetters,
  showBlackKeyLabels,
  targetKeyIds = [],
  theoryKeyIds = [],
  theoryKeyLabels = {},
  demoActiveKeyIds = [],
  wrongKeyId = null,
  onNotePress,
  onActiveKeysChange,
}) => {
  const [pressedIds, setPressedIds] = useState<string[]>([]);
  const pointerMapRef = useRef<Map<number, string>>(new Map());
  const keyboardHeldRef = useRef<Set<string>>(new Set());

  const syncActiveKeys = useCallback(() => {
    const unique = new Set<string>([
      ...pointerMapRef.current.values(),
      ...keyboardHeldRef.current.values(),
    ]);
    const list = Array.from(unique);
    setPressedIds(list);
    onActiveKeysChange?.(list);
  }, [onActiveKeysChange]);

  const triggerKeyDown = useCallback(
    (key: PianoKey) => {
      pianoSynth.noteOn(key.id, key.frequency);
      onNotePress?.(key);
    },
    [onNotePress]
  );

  const maybeReleaseAudio = useCallback((noteId: string) => {
    const stillHeldByPointer = Array.from(pointerMapRef.current.values()).includes(noteId);
    const stillHeldByKeyboard = keyboardHeldRef.current.has(noteId);
    if (!stillHeldByPointer && !stillHeldByKeyboard) {
      pianoSynth.noteOff(noteId);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const mapped = KEY_BY_SHORTCUT[e.key.toLowerCase()];
      if (!mapped) return;
      keyboardHeldRef.current.add(mapped.id);
      triggerKeyDown(mapped);
      syncActiveKeys();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const mapped = KEY_BY_SHORTCUT[e.key.toLowerCase()];
      if (!mapped) return;
      keyboardHeldRef.current.delete(mapped.id);
      maybeReleaseAudio(mapped.id);
      syncActiveKeys();
    };

    const handleWindowBlur = () => {
      pointerMapRef.current.clear();
      keyboardHeldRef.current.clear();
      pianoSynth.stopAll();
      syncActiveKeys();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [maybeReleaseAudio, syncActiveKeys, triggerKeyDown]);

  const handlePointerDown = (e: React.PointerEvent, key: PianoKey) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unsupported
    }
    pointerMapRef.current.set(e.pointerId, key.id);
    triggerKeyDown(key);
    syncActiveKeys();
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent) => {
    const prevId = pointerMapRef.current.get(e.pointerId);
    if (!prevId) return;
    pointerMapRef.current.delete(e.pointerId);
    maybeReleaseAudio(prevId);
    syncActiveKeys();
  };

  const targetSet = new Set(targetKeyIds);
  const theorySet = new Set(theoryKeyIds);
  const demoSet = new Set(demoActiveKeyIds);
  const pressedSet = new Set(pressedIds);

  const whiteWidthPct = 100 / WHITE_KEYS.length;
  const blackWidthPct = whiteWidthPct * 0.62;

  return (
    <section
      aria-label="Two-octave piano keyboard from C4 to C6"
      className="w-full rounded-3xl bg-[#30336b] p-2.5 sm:p-3.5 border border-[#242654]"
    >
      {/* Flat accent trim bar */}
      <div className="h-1.5 w-full rounded-full bg-[#22a6b3] mb-2.5" />

      <div className="piano-bed relative w-full h-52 sm:h-64 md:h-72 lg:h-80 rounded-2xl overflow-hidden bg-[#1E2048] p-1">
        {/* White Keys Row (15 keys: C4 .. C6) */}
        <div className="relative flex w-full h-full gap-[2px] sm:gap-[3px]">
          {WHITE_KEYS.map((key) => {
            const isPressed = pressedSet.has(key.id) || demoSet.has(key.id);
            const isTarget = targetSet.has(key.id);
            const isTheory = theorySet.has(key.id);
            const isWrong = wrongKeyId === key.id;
            const theoryTag = theoryKeyLabels[key.id];

            const stateClass = isWrong
              ? 'is-wrong'
              : isPressed
                ? 'is-pressed'
                : isTarget
                  ? 'is-target'
                  : isTheory
                    ? 'is-theory'
                    : '';

            return (
              <button
                key={key.id}
                type="button"
                aria-label={`Piano key ${key.letter} octave ${key.octave}`}
                onPointerDown={(e) => handlePointerDown(e, key)}
                onPointerUp={handlePointerUpOrCancel}
                onPointerCancel={handlePointerUpOrCancel}
                onContextMenu={(e) => e.preventDefault()}
                className={`white-key-surface ${stateClass} relative flex-1 h-full rounded-b-xl rounded-t-sm flex flex-col items-center justify-end pb-3 sm:pb-4 transition-transform duration-75 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#6ab04c]`}
              >
                {theoryTag && (
                  <span className="mb-1.5 px-1.5 py-0.5 rounded-md bg-[#6ab04c] text-[#1A2F11] text-[10px] sm:text-xs font-extrabold leading-none tabular-nums">
                    {theoryTag}
                  </span>
                )}

                {isTarget && (
                  <span className="mb-1.5 text-[10px] sm:text-xs font-extrabold text-[#30336b] uppercase tracking-wide leading-none">
                    Tap
                  </span>
                )}

                {showKeyLetters && (
                  <span
                    className={`font-display font-extrabold text-base sm:text-xl md:text-2xl leading-none ${
                      isTarget
                        ? 'text-[#30336b]'
                        : isTheory
                          ? 'text-[#285118]'
                          : 'text-[#30336b]'
                    }`}
                  >
                    {key.letter}
                  </span>
                )}

                {showKeyLetters && key.letter === 'C' && (
                  <span className="font-mono text-[10px] font-semibold text-[#5F7085] mt-0.5 leading-none tabular-nums">
                    {key.id}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Black Keys Overlay (10 keys: C#4 .. A#5) */}
        <div className="pointer-events-none absolute inset-x-1 top-1 h-[58%]">
          {BLACK_KEYS.map((key) => {
            const isPressed = pressedSet.has(key.id) || demoSet.has(key.id);
            const isTarget = targetSet.has(key.id);
            const isTheory = theorySet.has(key.id);
            const isWrong = wrongKeyId === key.id;
            const theoryTag = theoryKeyLabels[key.id];

            const stateClass = isWrong
              ? 'is-wrong'
              : isPressed
                ? 'is-pressed'
                : isTarget
                  ? 'is-target'
                  : isTheory
                    ? 'is-theory'
                    : '';

            const leftPct = (key.whiteIndex + 1) * whiteWidthPct - blackWidthPct / 2;

            return (
              <button
                key={key.id}
                type="button"
                aria-label={`Piano key ${key.letter} octave ${key.octave}`}
                onPointerDown={(e) => handlePointerDown(e, key)}
                onPointerUp={handlePointerUpOrCancel}
                onPointerCancel={handlePointerUpOrCancel}
                onContextMenu={(e) => e.preventDefault()}
                style={{
                  left: `${leftPct}%`,
                  width: `${blackWidthPct}%`,
                }}
                className={`pointer-events-auto black-key-surface ${stateClass} absolute top-0 h-full rounded-b-lg rounded-t-sm flex flex-col items-center justify-end pb-2 sm:pb-2.5 transition-transform duration-75 cursor-pointer select-none z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f9ca24]`}
              >
                {theoryTag && (
                  <span className="mb-1 px-1 py-0.5 rounded bg-white text-[#30336b] text-[9px] sm:text-[10px] font-extrabold leading-none tabular-nums">
                    {theoryTag}
                  </span>
                )}
                {showBlackKeyLabels && showKeyLetters && (
                  <span
                    className={`font-display font-bold text-[10px] sm:text-xs leading-none ${
                      isTarget || isTheory ? 'text-[#30336b]' : 'text-[#FAF4EC]'
                    }`}
                  >
                    {key.letter}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle footer inside flat piano frame */}
      <div className="mt-2 px-1 flex items-center justify-between text-[11px] font-medium text-[#95afc0]">
        <span>2 Octaves · C4 to C6</span>
        <span className="hidden md:inline">
          Multi-touch ready · Computer keys A–L play C4–D5
        </span>
      </div>
    </section>
  );
};

export { KEY_BY_ID };
