import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Star, Volume2 } from 'lucide-react';
import { pianoSynth } from '../audio/pianoSynth';
import { COMPANION_BY_ID } from '../data/badges';
import { NOTE_LESSON_STAGES, NoteLessonStage } from '../data/lessons';
import { KEY_BY_ID, PianoKey } from '../data/pianoNotes';
import { ProgressState } from '../hooks/useLocalProgress';
import { CompanionAvatar } from './CompanionAvatar';

interface NoteGamesStageProps {
  progress: ProgressState;
  registerKeyHandler: (handler: ((key: PianoKey) => void) | null) => void;
  onHighlightKeys: (keyIds: string[]) => void;
  onWrongKey: (keyId: string | null) => void;
  onCompleteLesson: (lessonId: string, starsEarned: number, accuracy: number) => void;
}

function generateQuestions(stage: NoteLessonStage): string[] {
  const result: string[] = [];
  for (let i = 0; i < stage.questionCount; i++) {
    let candidate = stage.poolNoteIds[Math.floor(Math.random() * stage.poolNoteIds.length)];
    if (stage.poolNoteIds.length > 1 && candidate === result[result.length - 1]) {
      const others = stage.poolNoteIds.filter((id) => id !== candidate);
      candidate = others[Math.floor(Math.random() * others.length)];
    }
    result.push(candidate);
  }
  return result;
}

export const NoteGamesStage: React.FC<NoteGamesStageProps> = ({
  progress,
  registerKeyHandler,
  onHighlightKeys,
  onWrongKey,
  onCompleteLesson,
}) => {
  const [selectedStage, setSelectedStage] = useState<NoteLessonStage | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [isDone, setIsDone] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const playTargetAudio = useCallback((noteId: string) => {
    const key = KEY_BY_ID[noteId];
    if (key) {
      pianoSynth.noteOn(key.id, key.frequency, 0.7);
    }
  }, []);

  const startStage = useCallback(
    (stage: NoteLessonStage) => {
      clearAdvanceTimer();
      const q = generateQuestions(stage);
      setSelectedStage(stage);
      setQuestions(q);
      setCurrentIndex(0);
      setMistakes(0);
      setIsDone(false);
      setIsAdvancing(false);
      setFeedbackText(
        stage.hintMode === 'ear'
          ? 'Listen closely and tap the key that matches this note!'
          : 'Tap the matching key on the piano below.'
      );
      if (stage.hintMode === 'ear' && q[0]) {
        window.setTimeout(() => playTargetAudio(q[0]), 220);
      }
    },
    [playTargetAudio]
  );

  const currentTargetId =
    selectedStage && !isDone && questions[currentIndex] ? questions[currentIndex] : null;
  const currentTargetKey = currentTargetId ? KEY_BY_ID[currentTargetId] : null;

  useEffect(() => {
    if (selectedStage && !isDone && selectedStage.hintMode === 'glow' && currentTargetId) {
      onHighlightKeys([currentTargetId]);
    } else {
      onHighlightKeys([]);
    }
    return () => onHighlightKeys([]);
  }, [currentTargetId, isDone, onHighlightKeys, selectedStage]);

  useEffect(() => {
    if (!selectedStage || isDone || !currentTargetKey) {
      registerKeyHandler(null);
      return;
    }

    const handlePress = (pressedKey: PianoKey) => {
      if (isAdvancing) return;

      const isMatch =
        selectedStage.hintMode === 'ear'
          ? pressedKey.id === currentTargetKey.id
          : pressedKey.letter === currentTargetKey.letter;

      if (isMatch) {
        setIsAdvancing(true);
        setFeedbackText(`Awesome! You found ${currentTargetKey.letter}!`);
        onWrongKey(null);

        const nextIdx = currentIndex + 1;
        timerRef.current = window.setTimeout(() => {
          if (nextIdx >= questions.length) {
            const totalAttempts = questions.length + mistakes;
            const accuracy = Math.round((questions.length / Math.max(1, totalAttempts)) * 100);
            const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
            setIsDone(true);
            setIsAdvancing(false);
            pianoSynth.playSuccessChime();
            onCompleteLesson(selectedStage.id, stars, accuracy);
          } else {
            setCurrentIndex(nextIdx);
            setIsAdvancing(false);
            setFeedbackText(
              selectedStage.hintMode === 'ear'
                ? 'Here comes the next mystery sound!'
                : 'Tap the next key on the piano!'
            );
            if (selectedStage.hintMode === 'ear') {
              playTargetAudio(questions[nextIdx]);
            }
          }
        }, 620);
      } else {
        setMistakes((m) => m + 1);
        pianoSynth.playGentleNudge();
        onWrongKey(pressedKey.id);
        setFeedbackText(
          selectedStage.hintMode === 'ear'
            ? `That was ${pressedKey.letter} — listen again and try another key!`
            : `You tapped ${pressedKey.letter} — keep looking for ${currentTargetKey.letter}!`
        );
      }
    };

    registerKeyHandler(handlePress);
    return () => registerKeyHandler(null);
  }, [
    currentIndex,
    currentTargetKey,
    isAdvancing,
    isDone,
    mistakes,
    onCompleteLesson,
    onWrongKey,
    playTargetAudio,
    questions,
    registerKeyHandler,
    selectedStage,
  ]);

  useEffect(() => () => clearAdvanceTimer(), []);

  if (!selectedStage) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#30336b]">
              Woodland Note Games
            </h2>
            <p className="text-sm text-[#5F7085]">
              Pick an animal friend to practice finding piano keys by letter or ear.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {NOTE_LESSON_STAGES.map((stage) => {
            const companion = COMPANION_BY_ID[stage.companionId];
            const stats = progress.completedLessons[stage.id];
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => startStage(stage)}
                className="text-left rounded-2xl bg-white border border-[#E5DDD3] p-4 hover:border-[#6ab04c] transition-colors flex items-start gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6ab04c]"
              >
                <CompanionAvatar companion={companion} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-extrabold text-base text-[#30336b] truncate">
                      {stage.title}
                    </h3>
                    {stats && (
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#30336b] tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#f9ca24] text-[#f9ca24]" />
                        {stats.stars}/3
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5F7085] mt-1 line-clamp-2">{stage.subtitle}</p>
                  <div className="mt-2 text-[11px] font-semibold text-[#5F7085] tabular-nums">
                    <span>{stage.questionCount} notes</span>
                    <span className="mx-1.5 text-[#95afc0]" aria-hidden="true">·</span>
                    <span>
                      {stage.hintMode === 'glow'
                        ? 'Glowing key hints'
                        : stage.hintMode === 'ear'
                          ? 'Ear listening'
                          : 'No hints'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const companion = COMPANION_BY_ID[selectedStage.companionId];
  const totalAttempts = questions.length + mistakes;
  const accuracy = Math.round((questions.length / Math.max(1, totalAttempts)) * 100);
  const starsEarned = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;

  return (
    <div className="rounded-3xl bg-white border border-[#E5DDD3] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0E8DC]">
        <button
          type="button"
          onClick={() => {
            clearAdvanceTimer();
            setSelectedStage(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] transition-colors min-h-[42px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All Note Games</span>
        </button>

        <div className="text-sm font-bold text-[#5F7085] tabular-nums">
          <span className="text-[#30336b]">{selectedStage.title}</span>
          <span className="mx-2 text-[#95afc0]" aria-hidden="true">·</span>
          <span>
            {isDone ? 'Complete' : `Note ${currentIndex + 1} of ${questions.length}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => startStage(selectedStage)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DDD3] px-3 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] transition-colors min-h-[42px]"
        >
          <RotateCcw className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
          <span>Restart</span>
        </button>
      </div>

      {isDone ? (
        <div className="py-5 flex flex-col sm:flex-row items-center gap-6 justify-center text-center sm:text-left">
          <CompanionAvatar companion={companion} size="lg" />
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-7 h-7 ${
                    n <= starsEarned
                      ? 'fill-[#f9ca24] text-[#f9ca24]'
                      : 'text-[#DCE3EA]'
                  }`}
                />
              ))}
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#30336b] mt-2">
              Hooray! Stage Complete
            </h3>
            <p className="text-sm text-[#5F7085] mt-1 tabular-nums">
              Accuracy: {accuracy}% · Earned {starsEarned} {starsEarned === 1 ? 'star' : 'stars'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5 justify-center sm:justify-start">
              <button
                type="button"
                onClick={() => startStage(selectedStage)}
                className="rounded-xl bg-[#6ab04c] text-[#1A2F11] px-4 py-2.5 text-sm font-extrabold hover:bg-[#5DA340] min-h-[44px]"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setSelectedStage(null)}
                className="rounded-xl border border-[#E5DDD3] bg-[#FAF4EC] text-[#30336b] px-4 py-2.5 text-sm font-bold hover:bg-[#EFE6DA] min-h-[44px]"
              >
                Choose Another Game
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-4 flex flex-col sm:flex-row items-center gap-5">
          <CompanionAvatar companion={companion} size="md" />

          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-bold text-[#5F7085]">
              {companion.name} asks:
            </p>

            <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-4">
              {selectedStage.hintMode === 'ear' ? (
                <button
                  type="button"
                  onClick={() => currentTargetId && playTargetAudio(currentTargetId)}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-[#ffbe76] px-5 py-3 text-base font-extrabold text-[#30336b] hover:bg-[#F5AE60] transition-colors min-h-[52px]"
                >
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                  <span>Hear Mystery Note</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-3">
                  <span className="text-lg sm:text-xl font-extrabold text-[#30336b]">
                    Find the key:
                  </span>
                  <span className="w-14 h-14 rounded-2xl bg-[#ffbe76] border-2 border-[#30336b]/15 flex items-center justify-center font-display text-3xl font-extrabold text-[#30336b]">
                    {currentTargetKey?.letter}
                  </span>
                </div>
              )}

              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#30336b]">
                {isAdvancing && (
                  <CheckCircle2 className="w-4 h-4 text-[#6ab04c] shrink-0" aria-hidden="true" />
                )}
                <span>{feedbackText}</span>
              </div>
            </div>

            <div className="mt-4 h-2.5 w-full rounded-full bg-[#FAF4EC] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6ab04c] transition-all duration-200"
                style={{ width: `${(currentIndex / questions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
