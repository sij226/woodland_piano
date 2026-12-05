import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Square, Star } from 'lucide-react';
import { pianoSynth } from '../audio/pianoSynth';
import { COMPANION_BY_ID } from '../data/badges';
import { KEY_BY_ID, PianoKey } from '../data/pianoNotes';
import { SONGS, Song, SongDifficulty } from '../data/songs';
import { ProgressState } from '../hooks/useLocalProgress';
import { CompanionAvatar } from './CompanionAvatar';

interface SongbookStageProps {
  progress: ProgressState;
  registerKeyHandler: (handler: ((key: PianoKey) => void) | null) => void;
  onHighlightKeys: (targetKeyIds: string[], demoKeyIds: string[]) => void;
  onWrongKey: (keyId: string | null) => void;
  onCompleteSong: (songId: string, starsEarned: number) => void;
}

const FILTERS: Array<'All Songs' | SongDifficulty> = [
  'All Songs',
  'First Melodies',
  'Favorites',
  'Next Steps',
];

export const SongbookStage: React.FC<SongbookStageProps> = ({
  progress,
  registerKeyHandler,
  onHighlightKeys,
  onWrongKey,
  onCompleteSong,
}) => {
  const [filter, setFilter] = useState<'All Songs' | SongDifficulty>('All Songs');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [playMode, setPlayMode] = useState<'practice' | 'listen'>('practice');
  const [tempoScale, setTempoScale] = useState<0.75 | 1>(1);
  const [stepIndex, setStepIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [demoActiveKey, setDemoActiveKey] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [statusHint, setStatusHint] = useState('');
  const demoTimerRef = useRef<number | null>(null);

  const stopDemoPlayback = useCallback(() => {
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setIsListening(false);
    setDemoActiveKey(null);
  }, []);

  const openSong = (song: Song) => {
    stopDemoPlayback();
    setSelectedSong(song);
    setPlayMode('practice');
    setStepIndex(0);
    setMistakes(0);
    setIsComplete(false);
    setStatusHint('Tap the glowing key when you are ready!');
  };

  const restartPractice = () => {
    stopDemoPlayback();
    setPlayMode('practice');
    setStepIndex(0);
    setMistakes(0);
    setIsComplete(false);
    setStatusHint('Tap the glowing key when you are ready!');
  };

  const startListenDemo = useCallback(
    (song: Song, fromIndex = 0) => {
      stopDemoPlayback();
      setPlayMode('listen');
      setIsComplete(false);
      setIsListening(true);
      setStatusHint('Listen closely and watch the keys light up!');

      const runStep = (idx: number) => {
        if (idx >= song.steps.length) {
          setIsListening(false);
          setDemoActiveKey(null);
          setStepIndex(0);
          setPlayMode('practice');
          setStatusHint('Your turn! Tap Practice keys at your own pace.');
          return;
        }

        const step = song.steps[idx];
        const key = KEY_BY_ID[step.noteId];
        const msPerBeat = (60 / (song.bpm * tempoScale)) * 1000;
        const durationMs = Math.max(220, step.beats * msPerBeat);

        setStepIndex(idx);
        setDemoActiveKey(step.noteId);
        if (key) {
          pianoSynth.noteOn(key.id, key.frequency, Math.max(0.2, (durationMs * 0.85) / 1000));
        }

        demoTimerRef.current = window.setTimeout(() => {
          runStep(idx + 1);
        }, durationMs);
      };

      runStep(fromIndex);
    },
    [stopDemoPlayback, tempoScale]
  );

  useEffect(() => {
    if (!selectedSong || isComplete) {
      onHighlightKeys([], []);
      return;
    }

    if (playMode === 'listen') {
      onHighlightKeys([], demoActiveKey ? [demoActiveKey] : []);
    } else {
      const step = selectedSong.steps[stepIndex];
      onHighlightKeys(step ? [step.noteId] : [], []);
    }

    return () => onHighlightKeys([], []);
  }, [demoActiveKey, isComplete, onHighlightKeys, playMode, selectedSong, stepIndex]);

  useEffect(() => {
    if (!selectedSong || playMode !== 'practice' || isComplete) {
      registerKeyHandler(null);
      return;
    }

    const currentStep = selectedSong.steps[stepIndex];
    if (!currentStep) {
      registerKeyHandler(null);
      return;
    }

    const handlePress = (pressedKey: PianoKey) => {
      if (pressedKey.id === currentStep.noteId) {
        onWrongKey(null);
        const nextIdx = stepIndex + 1;
        if (nextIdx >= selectedSong.steps.length) {
          setIsComplete(true);
          const totalAttempts = selectedSong.steps.length + mistakes;
          const accuracy = Math.round(
            (selectedSong.steps.length / Math.max(1, totalAttempts)) * 100
          );
          const stars = accuracy >= 88 ? 3 : accuracy >= 68 ? 2 : 1;
          window.setTimeout(() => pianoSynth.playSuccessChime(), 280);
          onCompleteSong(selectedSong.id, stars);
        } else {
          setStepIndex(nextIdx);
          const upcoming = KEY_BY_ID[selectedSong.steps[nextIdx].noteId];
          setStatusHint(`Nice! Next key: ${upcoming?.letter ?? ''}`);
        }
      } else {
        setMistakes((m) => m + 1);
        pianoSynth.playGentleNudge();
        onWrongKey(pressedKey.id);
        const targetKey = KEY_BY_ID[currentStep.noteId];
        setStatusHint(
          `That was ${pressedKey.letter} (${pressedKey.id}) — tap the glowing ${targetKey?.letter} (${targetKey?.id})`
        );
      }
    };

    registerKeyHandler(handlePress);
    return () => registerKeyHandler(null);
  }, [
    isComplete,
    mistakes,
    onCompleteSong,
    onWrongKey,
    playMode,
    registerKeyHandler,
    selectedSong,
    stepIndex,
  ]);

  useEffect(() => () => stopDemoPlayback(), [stopDemoPlayback]);

  if (!selectedSong) {
    const visibleSongs =
      filter === 'All Songs'
        ? SONGS
        : SONGS.filter((s) => s.difficulty === filter);

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#30336b]">Storybook Songbook</h2>
            <p className="text-sm text-[#5F7085]">
              Listen first to hear the melody, then practice with patient wait-for-note guidance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5DDD3] rounded-xl">
            {FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-[#30336b] text-white'
                    : 'text-[#5F7085] hover:text-[#30336b]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visibleSongs.map((song) => {
            const companion = COMPANION_BY_ID[song.companionId];
            const stats = progress.completedSongs[song.id];
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => openSong(song)}
                className="text-left rounded-2xl bg-white border border-[#E5DDD3] p-4 hover:border-[#6ab04c] transition-colors flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6ab04c]"
              >
                <div className="flex items-start gap-3">
                  <CompanionAvatar companion={companion} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-extrabold text-base text-[#30336b] leading-snug">
                      {song.title}
                    </h3>
                    <p className="text-xs text-[#5F7085] mt-1 line-clamp-2">{song.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-[#5F7085] pt-2 border-t border-[#F0E8DC] tabular-nums">
                  <span>
                    {song.difficulty} · {song.steps.length} notes
                  </span>
                  {stats ? (
                    <span className="inline-flex items-center gap-0.5 font-bold text-[#30336b]">
                      <Star className="w-3.5 h-3.5 fill-[#f9ca24] text-[#f9ca24]" />
                      {stats.stars}/3
                    </span>
                  ) : (
                    <span className="text-[#22a6b3] font-bold">Start</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const companion = COMPANION_BY_ID[selectedSong.companionId];
  const currentStep = selectedSong.steps[stepIndex];
  const currentKey = currentStep ? KEY_BY_ID[currentStep.noteId] : null;
  const upcomingSteps = selectedSong.steps.slice(stepIndex, stepIndex + 6);
  const totalAttempts = selectedSong.steps.length + mistakes;
  const accuracy = Math.round((selectedSong.steps.length / Math.max(1, totalAttempts)) * 100);
  const starsEarned = accuracy >= 88 ? 3 : accuracy >= 68 ? 2 : 1;

  return (
    <div className="rounded-3xl bg-white border border-[#E5DDD3] p-4 sm:p-5 space-y-4">
      {/* Song Controls Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0E8DC]">
        <button
          type="button"
          onClick={() => {
            stopDemoPlayback();
            setSelectedSong(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] min-h-[42px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Songbook</span>
        </button>

        <div className="text-center">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#30336b]">
            {selectedSong.title}
          </h2>
          <div className="text-xs font-semibold text-[#5F7085] tabular-nums">
            <span>{selectedSong.difficulty}</span>
            <span className="mx-1.5 text-[#95afc0]" aria-hidden="true">·</span>
            <span>
              {isComplete
                ? 'Finished!'
                : `Note ${stepIndex + 1} of ${selectedSong.steps.length}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF4EC] border border-[#E5DDD3]">
            <button
              type="button"
              onClick={() => setTempoScale(0.75)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                tempoScale === 0.75 ? 'bg-[#30336b] text-white' : 'text-[#5F7085]'
              }`}
            >
              Slow
            </button>
            <button
              type="button"
              onClick={() => setTempoScale(1)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                tempoScale === 1 ? 'bg-[#30336b] text-white' : 'text-[#5F7085]'
              }`}
            >
              Normal
            </button>
          </div>

          {isListening ? (
            <button
              type="button"
              onClick={() => {
                stopDemoPlayback();
                setPlayMode('practice');
                setStatusHint('Paused! Tap the glowing key to continue yourself.');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ff7979] text-[#30336b] px-3.5 py-2 text-sm font-extrabold hover:bg-[#F56565] min-h-[42px] whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Stop Demo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startListenDemo(selectedSong, 0)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffbe76] text-[#30336b] px-3.5 py-2 text-sm font-extrabold hover:bg-[#F5AE60] min-h-[42px] whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Listen First</span>
            </button>
          )}

          <button
            type="button"
            onClick={restartPractice}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DDD3] px-3 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] min-h-[42px] whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {isComplete ? (
        <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
          <CompanionAvatar companion={companion} size="lg" />
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-7 h-7 ${
                    n <= starsEarned ? 'fill-[#f9ca24] text-[#f9ca24]' : 'text-[#DCE3EA]'
                  }`}
                />
              ))}
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#30336b] mt-2">
              Bravo! You played {selectedSong.title}!
            </h3>
            <p className="text-sm text-[#5F7085] mt-1 tabular-nums">
              Accuracy: {accuracy}% · {starsEarned} {starsEarned === 1 ? 'star' : 'stars'} saved
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 justify-center sm:justify-start">
              <button
                type="button"
                onClick={restartPractice}
                className="rounded-xl bg-[#6ab04c] text-[#1A2F11] px-4 py-2.5 text-sm font-extrabold hover:bg-[#5DA340] min-h-[44px]"
              >
                Practice Again
              </button>
              <button
                type="button"
                onClick={() => startListenDemo(selectedSong, 0)}
                className="rounded-xl bg-[#ffbe76] text-[#30336b] px-4 py-2.5 text-sm font-extrabold hover:bg-[#F5AE60] min-h-[44px]"
              >
                Listen Again
              </button>
              <button
                type="button"
                onClick={() => setSelectedSong(null)}
                className="rounded-xl border border-[#E5DDD3] bg-[#FAF4EC] text-[#30336b] px-4 py-2.5 text-sm font-bold hover:bg-[#EFE6DA] min-h-[44px]"
              >
                Pick Another Song
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex items-center gap-3.5 shrink-0">
              <CompanionAvatar companion={companion} size="md" />
              <div className="rounded-2xl bg-[#ffbe76] border-2 border-[#30336b]/15 px-5 py-2.5 text-center min-w-[96px]">
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#30336b]">
                  {playMode === 'listen' ? 'Playing' : 'Next Key'}
                </div>
                <div className="font-display text-4xl font-extrabold text-[#30336b] leading-none mt-0.5">
                  {currentKey?.letter}
                </div>
                {currentStep?.lyric && (
                  <div className="text-xs font-bold text-[#30336b]/85 mt-1">
                    “{currentStep.lyric}”
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 w-full">
              <div className="text-xs font-bold text-[#5F7085] mb-2">
                {statusHint}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {upcomingSteps.map((st, offset) => {
                  const k = KEY_BY_ID[st.noteId];
                  const isCurrent = offset === 0;
                  return (
                    <div
                      key={`${stepIndex + offset}-${st.noteId}`}
                      className={`rounded-2xl px-3.5 py-2 border text-center min-w-[60px] shrink-0 transition-colors ${
                        isCurrent
                          ? 'bg-[#ffbe76]/40 border-[#ffbe76]'
                          : 'bg-[#FAF4EC] border-[#E5DDD3] opacity-85'
                      }`}
                    >
                      <div className="font-display font-extrabold text-xl leading-none text-[#30336b]">
                        {k?.letter}
                      </div>
                      <div className="text-[11px] font-medium text-[#5F7085] mt-1 truncate max-w-[68px]">
                        {st.lyric ?? st.noteId}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[#FAF4EC] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6ab04c] transition-all duration-150"
              style={{ width: `${(stepIndex / selectedSong.steps.length) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
