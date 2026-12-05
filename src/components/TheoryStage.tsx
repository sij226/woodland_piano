import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, Sparkles } from 'lucide-react';
import { pianoSynth } from '../audio/pianoSynth';
import { COMPANION_BY_ID } from '../data/badges';
import { KEY_BY_ID, PianoKey } from '../data/pianoNotes';
import { SCALES, TRIADS, ScaleDef, TriadDef } from '../data/theory';
import { ProgressState } from '../hooks/useLocalProgress';
import { CompanionAvatar } from './CompanionAvatar';

interface TheoryStageProps {
  progress: ProgressState;
  registerKeyHandler: (handler: ((key: PianoKey) => void) | null) => void;
  onHighlightTheory: (
    theoryKeyIds: string[],
    labels: Record<string, string>,
    targetKeyIds: string[],
    demoKeyIds: string[]
  ) => void;
  onExploredTheory: (theoryId: string) => void;
}

export const TheoryStage: React.FC<TheoryStageProps> = ({
  progress,
  registerKeyHandler,
  onHighlightTheory,
  onExploredTheory,
}) => {
  const [subTab, setSubTab] = useState<'scales' | 'triads'>('scales');
  const [selectedScale, setSelectedScale] = useState<ScaleDef>(SCALES[0]);
  const [selectedTriad, setSelectedTriad] = useState<TriadDef>(TRIADS[0]);
  const [scalePracticeStep, setScalePracticeStep] = useState<number | null>(null);
  const [triadCollected, setTriadCollected] = useState<string[]>([]);
  const [demoKeys, setDemoKeys] = useState<string[]>([]);
  const [message, setMessage] = useState<string>('');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (subTab === 'scales') {
      const labels: Record<string, string> = {};
      selectedScale.notes.forEach((id, i) => {
        labels[id] = String(i + 1);
      });
      const target =
        scalePracticeStep !== null && selectedScale.notes[scalePracticeStep]
          ? [selectedScale.notes[scalePracticeStep]]
          : [];
      onHighlightTheory(selectedScale.notes, labels, target, demoKeys);
    } else {
      const labels: Record<string, string> = {};
      selectedTriad.notes.forEach((id, idx) => {
        labels[id] = idx === 0 ? '1' : idx === 1 ? '3' : '5';
      });
      const remaining = selectedTriad.notes.filter((id) => !triadCollected.includes(id));
      onHighlightTheory(selectedTriad.notes, labels, remaining, demoKeys);
    }

    return () => {
      onHighlightTheory([], {}, [], []);
    };
  }, [
    demoKeys,
    onHighlightTheory,
    scalePracticeStep,
    selectedScale,
    selectedTriad,
    subTab,
    triadCollected,
  ]);

  useEffect(() => {
    if (subTab === 'scales' && scalePracticeStep !== null) {
      const targetId = selectedScale.notes[scalePracticeStep];
      registerKeyHandler((pressed) => {
        if (pressed.id === targetId) {
          const next = scalePracticeStep + 1;
          if (next >= selectedScale.notes.length) {
            setScalePracticeStep(null);
            setMessage(`Hooray! You climbed all of ${selectedScale.name}!`);
            pianoSynth.playSuccessChime();
            onExploredTheory(selectedScale.id);
          } else {
            setScalePracticeStep(next);
            const nextKey = KEY_BY_ID[selectedScale.notes[next]];
            setMessage(`Great! Next tap ${nextKey?.letter ?? ''}`);
          }
        }
      });
      return () => registerKeyHandler(null);
    }

    if (subTab === 'triads') {
      registerKeyHandler((pressed) => {
        if (!selectedTriad.notes.includes(pressed.id)) return;
        setTriadCollected((prev) => {
          if (prev.includes(pressed.id)) return prev;
          const updated = [...prev, pressed.id];
          if (updated.length === 3) {
            setMessage(`Lovely! You built the ${selectedTriad.name}!`);
            pianoSynth.playSuccessChime();
            onExploredTheory(selectedTriad.id);
          } else {
            setMessage(`Found ${updated.length} of 3 triad notes!`);
          }
          return updated;
        });
      });
      return () => registerKeyHandler(null);
    }

    registerKeyHandler(null);
    return undefined;
  }, [
    onExploredTheory,
    registerKeyHandler,
    scalePracticeStep,
    selectedScale,
    selectedTriad,
    subTab,
  ]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handlePlayScaleDemo = () => {
    clearTimers();
    setScalePracticeStep(null);
    setMessage(`Listening to ${selectedScale.name}...`);
    selectedScale.notes.forEach((noteId, idx) => {
      const t = window.setTimeout(() => {
        const key = KEY_BY_ID[noteId];
        if (key) {
          pianoSynth.noteOn(key.id, key.frequency, 0.42);
          setDemoKeys([noteId]);
        }
      }, idx * 360);
      timersRef.current.push(t);
    });
    const endT = window.setTimeout(() => {
      setDemoKeys([]);
      setMessage('Now try tapping Step Up Yourself!');
      onExploredTheory(selectedScale.id);
    }, selectedScale.notes.length * 360 + 250);
    timersRef.current.push(endT);
  };

  const handlePlayTriadTogether = () => {
    clearTimers();
    setMessage(`Listening to ${selectedTriad.name} all together!`);
    setDemoKeys([...selectedTriad.notes]);
    selectedTriad.notes.forEach((noteId) => {
      const key = KEY_BY_ID[noteId];
      if (key) pianoSynth.noteOn(key.id, key.frequency, 0.9);
    });
    const endT = window.setTimeout(() => {
      setDemoKeys([]);
    }, 850);
    timersRef.current.push(endT);
    onExploredTheory(selectedTriad.id);
  };

  const hazel = COMPANION_BY_ID['hazel'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Left Selector Panel */}
      <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E5DDD3] p-4 flex flex-col gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#FAF4EC] border border-[#E5DDD3] rounded-xl">
          <button
            type="button"
            onClick={() => {
              clearTimers();
              setDemoKeys([]);
              setSubTab('scales');
              setMessage('');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
              subTab === 'scales'
                ? 'bg-[#30336b] text-white'
                : 'text-[#5F7085] hover:text-[#30336b]'
            }`}
          >
            Scales
          </button>
          <button
            type="button"
            onClick={() => {
              clearTimers();
              setDemoKeys([]);
              setScalePracticeStep(null);
              setTriadCollected([]);
              setSubTab('triads');
              setMessage('');
            }}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
              subTab === 'triads'
                ? 'bg-[#30336b] text-white'
                : 'text-[#5F7085] hover:text-[#30336b]'
            }`}
          >
            Chords &amp; Triads
          </button>
        </div>

        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {subTab === 'scales'
            ? SCALES.map((scale) => {
                const active = selectedScale.id === scale.id;
                const done = progress.exploredTheoryIds.includes(scale.id);
                return (
                  <button
                    key={scale.id}
                    type="button"
                    onClick={() => {
                      clearTimers();
                      setDemoKeys([]);
                      setSelectedScale(scale);
                      setScalePracticeStep(null);
                      setMessage('');
                    }}
                    className={`w-full text-left rounded-2xl p-3 border transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#6ab04c]/15 border-[#6ab04c]'
                        : 'bg-[#FAF4EC]/70 border-[#E5DDD3] hover:bg-[#FAF4EC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-[#30336b] truncate">
                        {scale.name}
                      </div>
                      <div className="text-xs text-[#5F7085] truncate">{scale.mood}</div>
                    </div>
                    {done && (
                      <CheckCircle2 className="w-4 h-4 text-[#6ab04c] shrink-0" aria-label="Explored" />
                    )}
                  </button>
                );
              })
            : TRIADS.map((triad) => {
                const active = selectedTriad.id === triad.id;
                const done = progress.exploredTheoryIds.includes(triad.id);
                return (
                  <button
                    key={triad.id}
                    type="button"
                    onClick={() => {
                      clearTimers();
                      setDemoKeys([]);
                      setSelectedTriad(triad);
                      setTriadCollected([]);
                      setMessage('');
                    }}
                    className={`w-full text-left rounded-2xl p-3 border transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#6ab04c]/15 border-[#6ab04c]'
                        : 'bg-[#FAF4EC]/70 border-[#E5DDD3] hover:bg-[#FAF4EC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-[#30336b] truncate">
                        {triad.name}
                      </div>
                      <div className="text-xs text-[#5F7085] truncate">{triad.mood}</div>
                    </div>
                    {done && (
                      <CheckCircle2 className="w-4 h-4 text-[#6ab04c] shrink-0" aria-label="Explored" />
                    )}
                  </button>
                );
              })}
        </div>
      </div>

      {/* Right Interactive Theory Stage */}
      <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E5DDD3] p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <CompanionAvatar companion={hazel} size="md" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#5F7085]">
              <span>{hazel.name}</span>
              <span className="mx-2 text-[#95afc0]" aria-hidden="true">·</span>
              <span className="text-[#22a6b3]">
                {subTab === 'scales' ? selectedScale.mood : selectedTriad.mood}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#30336b] mt-0.5">
              {subTab === 'scales' ? selectedScale.name : selectedTriad.name}
            </h2>
            <p className="text-sm text-[#5F7085] mt-1">
              {subTab === 'scales' ? selectedScale.description : selectedTriad.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subTab === 'scales'
            ? selectedScale.notes.map((id, idx) => {
                const k = KEY_BY_ID[id];
                const isTarget = scalePracticeStep === idx;
                const isDoneStep = scalePracticeStep !== null && idx < scalePracticeStep;
                return (
                  <div
                    key={`${id}-${idx}`}
                    className={`rounded-xl px-3 py-1.5 border text-center min-w-[44px] ${
                      isTarget
                        ? 'bg-[#ffbe76] border-[#30336b]/20 text-[#30336b]'
                        : isDoneStep
                          ? 'bg-[#6ab04c]/20 border-[#6ab04c] text-[#30336b]'
                          : 'bg-[#FAF4EC] border-[#E5DDD3] text-[#30336b]'
                    }`}
                  >
                    <div className="font-display font-extrabold text-base leading-tight">
                      {k?.letter}
                    </div>
                    <div className="font-mono text-[10px] text-[#5F7085] tabular-nums">
                      {idx + 1}
                    </div>
                  </div>
                );
              })
            : selectedTriad.notes.map((id, idx) => {
                const k = KEY_BY_ID[id];
                const isFound = triadCollected.includes(id);
                return (
                  <div
                    key={id}
                    className={`rounded-xl px-3.5 py-2 border flex items-center gap-2 ${
                      isFound
                        ? 'bg-[#6ab04c]/20 border-[#6ab04c] text-[#30336b]'
                        : 'bg-[#ffbe76]/45 border-[#ffbe76] text-[#30336b]'
                    }`}
                  >
                    <span className="font-display font-extrabold text-lg">{k?.letter}</span>
                    <span className="text-xs font-bold">{selectedTriad.roleLabels[idx]}</span>
                  </div>
                );
              })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0E8DC]">
          <div className="flex flex-wrap items-center gap-2.5">
            {subTab === 'scales' ? (
              <>
                <button
                  type="button"
                  onClick={handlePlayScaleDemo}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#ffbe76] text-[#30336b] px-4 py-2.5 text-sm font-extrabold hover:bg-[#F5AE60] min-h-[44px] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Play Scale</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearTimers();
                    setDemoKeys([]);
                    setScalePracticeStep(0);
                    setMessage(`Start on ${KEY_BY_ID[selectedScale.notes[0]]?.letter}!`);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6ab04c] text-[#1A2F11] px-4 py-2.5 text-sm font-extrabold hover:bg-[#5DA340] min-h-[44px] whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Step Up Yourself</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handlePlayTriadTogether}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#ffbe76] text-[#30336b] px-4 py-2.5 text-sm font-extrabold hover:bg-[#F5AE60] min-h-[44px] whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Play Chord Together</span>
                </button>
                {triadCollected.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTriadCollected([]);
                      setMessage('Tap all 3 glowing keys together or one by one!');
                    }}
                    className="rounded-xl border border-[#E5DDD3] px-3.5 py-2.5 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] min-h-[44px]"
                  >
                    Clear Notes
                  </button>
                )}
              </>
            )}
          </div>

          {message && (
            <span className="text-sm font-bold text-[#30336b]">{message}</span>
          )}
        </div>
      </div>
    </div>
  );
};
