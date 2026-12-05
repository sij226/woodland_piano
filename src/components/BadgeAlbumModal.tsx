import React, { useState } from 'react';
import { Award, Calendar, Music, RotateCcw, Star, X } from 'lucide-react';
import { COMPANIONS } from '../data/badges';
import { ProgressState } from '../hooks/useLocalProgress';
import { CompanionAvatar } from './CompanionAvatar';

interface BadgeAlbumModalProps {
  isOpen: boolean;
  progress: ProgressState;
  onClose: () => void;
  onResetProgress: () => void;
}

export const BadgeAlbumModal: React.FC<BadgeAlbumModalProps> = ({
  isOpen,
  progress,
  onClose,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const songsCount = Object.keys(progress.completedSongs).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#30336b]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-album-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF4EC] border border-[#E5DDD3] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5DDD3]">
          <div>
            <h2 id="badge-album-title" className="font-display text-2xl font-extrabold text-[#30336b]">
              Woodland Sticker &amp; Badge Album
            </h2>
            <p className="text-sm text-[#5F7085] mt-0.5">
              Saved right on this device—unlock every animal friend by playing songs, games, and chords.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close badge album"
            className="w-11 h-11 rounded-xl bg-white border border-[#E5DDD3] flex items-center justify-center text-[#30336b] hover:bg-[#F3ECE0] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="rounded-2xl bg-white border border-[#E5DDD3] p-3.5 flex items-center gap-3">
            <Star className="w-6 h-6 fill-[#f9ca24] text-[#f9ca24] shrink-0" aria-hidden="true" />
            <div>
              <div className="font-display text-xl font-extrabold text-[#30336b] tabular-nums">
                {progress.starsTotal}
              </div>
              <div className="text-xs font-semibold text-[#5F7085]">Total Stars</div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5DDD3] p-3.5 flex items-center gap-3">
            <Music className="w-6 h-6 text-[#6ab04c] shrink-0" aria-hidden="true" />
            <div>
              <div className="font-display text-xl font-extrabold text-[#30336b] tabular-nums">
                {songsCount}
              </div>
              <div className="text-xs font-semibold text-[#5F7085]">Songs Played</div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5DDD3] p-3.5 flex items-center gap-3">
            <Calendar className="w-6 h-6 text-[#22a6b3] shrink-0" aria-hidden="true" />
            <div>
              <div className="font-display text-xl font-extrabold text-[#30336b] tabular-nums">
                {progress.practiceDates.length}
              </div>
              <div className="text-xs font-semibold text-[#5F7085]">Practice Days</div>
            </div>
          </div>
        </div>

        {/* 6 Woodland Animal Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-5">
          {COMPANIONS.map((companion) => {
            const isUnlocked = progress.unlockedBadgeIds.includes(companion.id);
            return (
              <div
                key={companion.id}
                className={`rounded-2xl p-4 border flex items-center gap-4 ${
                  isUnlocked
                    ? 'bg-white border-[#6ab04c]'
                    : 'bg-white/60 border-[#E5DDD3]'
                }`}
              >
                <CompanionAvatar companion={companion} size="md" locked={!isUnlocked} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Award
                      className={`w-4 h-4 shrink-0 ${
                        isUnlocked ? 'text-[#6ab04c]' : 'text-[#95afc0]'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-xs font-bold ${
                        isUnlocked ? 'text-[#6ab04c]' : 'text-[#5F7085]'
                      }`}
                    >
                      {isUnlocked ? 'Unlocked' : 'Keep Playing'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#30336b] mt-0.5">
                    {companion.badgeTitle}
                  </h3>
                  <p className="text-xs text-[#5F7085] mt-0.5">
                    {companion.badgeCriteria}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Parent Reset Option */}
        <div className="mt-6 pt-4 border-t border-[#E5DDD3] flex flex-wrap items-center justify-between gap-3">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#30336b]">
                Erase all local stars and badges?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#ff7979] text-[#30336b] px-3 py-1.5 text-xs font-extrabold hover:bg-[#F56565]"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg bg-white border border-[#E5DDD3] px-3 py-1.5 text-xs font-bold text-[#30336b]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5F7085] hover:text-[#30336b]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Local Progress</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#30336b] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#252856] min-h-[42px]"
          >
            Back to Piano
          </button>
        </div>
      </div>
    </div>
  );
};
