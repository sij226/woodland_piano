import React from 'react';
import { Volume2, Eye, Sparkles, Music } from 'lucide-react';
import { COMPANION_BY_ID } from '../data/badges';
import { KEY_BY_ID } from '../data/pianoNotes';
import { detectChordName } from '../data/theory';
import { CompanionAvatar } from './CompanionAvatar';

export type AppMode = 'free' | 'games' | 'theory' | 'songs';

interface FreePlayStageProps {
  activeKeys: string[];
  lastPlayedNoteId: string | null;
  showKeyLetters: boolean;
  showBlackKeyLabels: boolean;
  volume: number;
  onToggleKeyLetters: () => void;
  onToggleBlackLabels: () => void;
  onVolumeChange: (val: number) => void;
  onNavigateMode: (mode: AppMode) => void;
}

export const FreePlayStage: React.FC<FreePlayStageProps> = ({
  activeKeys,
  lastPlayedNoteId,
  showKeyLetters,
  showBlackKeyLabels,
  volume,
  onToggleKeyLetters,
  onToggleBlackLabels,
  onVolumeChange,
  onNavigateMode,
}) => {
  const barnaby = COMPANION_BY_ID['barnaby'];
  const chordName = detectChordName(activeKeys);
  const displayNotes =
    activeKeys.length > 0
      ? activeKeys.map((id) => KEY_BY_ID[id]).filter(Boolean)
      : lastPlayedNoteId && KEY_BY_ID[lastPlayedNoteId]
        ? [KEY_BY_ID[lastPlayedNoteId]]
        : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Companion & Live Note Display */}
      <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E5DDD3] p-5 flex flex-col sm:flex-row items-center gap-5">
        <CompanionAvatar companion={barnaby} size="lg" />

        <div className="flex-1 text-center sm:text-left min-w-0">
          <div className="text-xs font-bold text-[#5F7085]">
            <span>{barnaby.name}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Free Play Studio</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#30336b] mt-1">
            {chordName ? `You played ${chordName}!` : 'Play anything you imagine'}
          </h2>
          <p className="text-sm text-[#5F7085] mt-1">
            {chordName
              ? 'Three notes together make harmony! Try another chord or melody.'
              : barnaby.greeting}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 min-h-[48px]">
            {displayNotes.length > 0 ? (
              displayNotes.map((key) => (
                <div
                  key={key.id}
                  className="inline-flex items-baseline gap-1.5 rounded-2xl bg-[#FAF4EC] border border-[#E5DDD3] px-4 py-2"
                >
                  <span className="font-display text-2xl font-extrabold text-[#30336b] leading-none">
                    {key.letter}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#5F7085] tabular-nums">
                    {key.id}
                  </span>
                </div>
              ))
            ) : (
              <div className="inline-flex items-center gap-2 text-sm font-medium text-[#5F7085]">
                <Music className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
                <span>Tap any piano key below to see its letter light up here</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Piano Controls & Quick Activities */}
      <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E5DDD3] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="piano-volume"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#30336b]"
            >
              <Volume2 className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
              <span>Volume: {Math.round(volume * 100)}%</span>
            </label>
            <input
              id="piano-volume"
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
              className="w-36 accent-[#6ab04c] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleKeyLetters}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold border transition-colors min-h-[42px] whitespace-nowrap ${
                showKeyLetters
                  ? 'bg-[#6ab04c]/15 border-[#6ab04c] text-[#30336b]'
                  : 'bg-[#FAF4EC] border-[#E5DDD3] text-[#5F7085]'
              }`}
            >
              <Eye className="w-4 h-4 text-[#6ab04c]" aria-hidden="true" />
              <span>{showKeyLetters ? 'Key Letters: On' : 'Key Letters: Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleBlackLabels}
              disabled={!showKeyLetters}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold border transition-colors min-h-[42px] whitespace-nowrap disabled:opacity-45 ${
                showBlackKeyLabels && showKeyLetters
                  ? 'bg-[#ffbe76]/30 border-[#ffbe76] text-[#30336b]'
                  : 'bg-[#FAF4EC] border-[#E5DDD3] text-[#5F7085]'
              }`}
            >
              <span>{showBlackKeyLabels ? 'Sharp Labels: On' : 'Sharp Labels: Off'}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#F0E8DC] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateMode('games')}
            className="flex-1 min-w-[130px] rounded-xl bg-[#6ab04c] text-[#1A2F11] px-4 py-2.5 text-sm font-extrabold hover:bg-[#5DA340] transition-colors inline-flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Play Note Games</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateMode('songs')}
            className="flex-1 min-w-[130px] rounded-xl bg-[#ffbe76] text-[#30336b] px-4 py-2.5 text-sm font-extrabold hover:bg-[#F5AE60] transition-colors inline-flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <Music className="w-4 h-4" aria-hidden="true" />
            <span>Learn a Song</span>
          </button>
        </div>
      </div>
    </div>
  );
};
