import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Star, X } from 'lucide-react';
import { pianoSynth } from './audio/pianoSynth';
import { BadgeAlbumModal } from './components/BadgeAlbumModal';
import { CompanionAvatar } from './components/CompanionAvatar';
import { AppMode, FreePlayStage } from './components/FreePlayStage';
import { NoteGamesStage } from './components/NoteGamesStage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PianoKeyboard } from './components/PianoKeyboard';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SongbookStage } from './components/SongbookStage';
import { TheoryStage } from './components/TheoryStage';
import { COMPANION_BY_ID } from './data/badges';
import { PianoKey } from './data/pianoNotes';
import { useLocalProgress } from './hooks/useLocalProgress';

const NAV_ITEMS: Array<{ id: AppMode; label: string }> = [
  { id: 'free', label: 'Free Play' },
  { id: 'games', label: 'Note Games' },
  { id: 'theory', label: 'Chords & Scales' },
  { id: 'songs', label: 'Songbook' },
];

export default function App() {
  const {
    progress,
    newlyUnlockedBadgeId,
    dismissNewBadge,
    recordSongCompletion,
    recordLessonCompletion,
    recordTheoryExplored,
    updatePreferences,
    resetProgress,
  } = useLocalProgress();

  const [mode, setMode] = useState<AppMode>('free');
  const [albumOpen, setAlbumOpen] = useState(false);

  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [lastPlayedNoteId, setLastPlayedNoteId] = useState<string | null>(null);

  const [targetKeyIds, setTargetKeyIds] = useState<string[]>([]);
  const [theoryKeyIds, setTheoryKeyIds] = useState<string[]>([]);
  const [theoryKeyLabels, setTheoryKeyLabels] = useState<Record<string, string>>({});
  const [demoActiveKeyIds, setDemoActiveKeyIds] = useState<string[]>([]);
  const [wrongKeyId, setWrongKeyId] = useState<string | null>(null);

  const keyHandlerRef = useRef<((key: PianoKey) => void) | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  useEffect(() => {
    pianoSynth.setVolume(progress.volume);
  }, [progress.volume]);

  const registerKeyHandler = useCallback((handler: ((key: PianoKey) => void) | null) => {
    keyHandlerRef.current = handler;
  }, []);

  const handleNotePress = useCallback((key: PianoKey) => {
    setLastPlayedNoteId(key.id);
    keyHandlerRef.current?.(key);
  }, []);

  const handleWrongKey = useCallback((keyId: string | null) => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    setWrongKeyId(keyId);
    if (keyId) {
      wrongTimerRef.current = window.setTimeout(() => {
        setWrongKeyId(null);
      }, 360);
    }
  }, []);

  const handleModeSwitch = (nextMode: AppMode) => {
    pianoSynth.stopAll();
    setTargetKeyIds([]);
    setTheoryKeyIds([]);
    setTheoryKeyLabels({});
    setDemoActiveKeyIds([]);
    setWrongKeyId(null);
    keyHandlerRef.current = null;
    setMode(nextMode);
  };

  const handleHighlightTheory = useCallback(
    (
      nextTheoryIds: string[],
      labels: Record<string, string>,
      nextTargetIds: string[],
      nextDemoIds: string[]
    ) => {
      setTheoryKeyIds(nextTheoryIds);
      setTheoryKeyLabels(labels);
      setTargetKeyIds(nextTargetIds);
      setDemoActiveKeyIds(nextDemoIds);
    },
    []
  );

  const handleHighlightSong = useCallback((nextTargetIds: string[], nextDemoIds: string[]) => {
    setTargetKeyIds(nextTargetIds);
    setDemoActiveKeyIds(nextDemoIds);
  }, []);

  const unlockedCompanion = newlyUnlockedBadgeId
    ? COMPANION_BY_ID[newlyUnlockedBadgeId]
    : null;

  return (
    <div className="min-h-screen bg-[#FAF4EC] text-[#30336b] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF4EC]/95 backdrop-blur-sm border-b border-[#E5DDD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleModeSwitch('free')}
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#30336b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6ab04c] rounded-lg"
          >
            Woodland Keys
          </button>

          {/* Zone 2: Single-Line Navigation Links */}
          <nav
            aria-label="Learning modes"
            className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleModeSwitch(item.id)}
                  className={`relative py-2 text-sm sm:text-base font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6ab04c] rounded-md ${
                    isActive
                      ? 'text-[#30336b]'
                      : 'text-[#5F7085] hover:text-[#30336b]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#6ab04c]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Install */}
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setAlbumOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#30336b] text-white px-3.5 py-2 text-sm font-bold hover:bg-[#252856] transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6ab04c]"
            >
              <Award className="w-4 h-4 text-[#ffbe76]" aria-hidden="true" />
              <span>Badges</span>
              <span className="text-xs font-bold text-[#ffbe76] tabular-nums">
                {progress.unlockedBadgeIds.length}/6
              </span>
              <span aria-hidden="true" className="text-[#95afc0]">
                ·
              </span>
              <Star className="w-3.5 h-3.5 fill-[#f9ca24] text-[#f9ca24]" aria-hidden="true" />
              <span className="text-xs font-bold tabular-nums">{progress.starsTotal}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Landscape Studio Stage + Docked 2-Octave Keyboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-col justify-between gap-4">
        <div className="w-full">
          {mode === 'free' && (
            <FreePlayStage
              activeKeys={activeKeys}
              lastPlayedNoteId={lastPlayedNoteId}
              showKeyLetters={progress.showKeyLetters}
              showBlackKeyLabels={progress.showBlackKeyLabels}
              volume={progress.volume}
              onToggleKeyLetters={() =>
                updatePreferences({ showKeyLetters: !progress.showKeyLetters })
              }
              onToggleBlackLabels={() =>
                updatePreferences({ showBlackKeyLabels: !progress.showBlackKeyLabels })
              }
              onVolumeChange={(val) => updatePreferences({ volume: val })}
              onNavigateMode={handleModeSwitch}
            />
          )}

          {mode === 'games' && (
            <NoteGamesStage
              progress={progress}
              registerKeyHandler={registerKeyHandler}
              onHighlightKeys={setTargetKeyIds}
              onWrongKey={handleWrongKey}
              onCompleteLesson={recordLessonCompletion}
            />
          )}

          {mode === 'theory' && (
            <TheoryStage
              progress={progress}
              registerKeyHandler={registerKeyHandler}
              onHighlightTheory={handleHighlightTheory}
              onExploredTheory={recordTheoryExplored}
            />
          )}

          {mode === 'songs' && (
            <SongbookStage
              progress={progress}
              registerKeyHandler={registerKeyHandler}
              onHighlightKeys={handleHighlightSong}
              onWrongKey={handleWrongKey}
              onCompleteSong={recordSongCompletion}
            />
          )}
        </div>

        {/* Always-Ready 2-Octave Multi-Touch Keyboard */}
        <div className="mt-auto">
          <PianoKeyboard
            showKeyLetters={progress.showKeyLetters}
            showBlackKeyLabels={progress.showBlackKeyLabels}
            targetKeyIds={targetKeyIds}
            theoryKeyIds={theoryKeyIds}
            theoryKeyLabels={theoryKeyLabels}
            demoActiveKeyIds={demoActiveKeyIds}
            wrongKeyId={wrongKeyId}
            onNotePress={handleNotePress}
            onActiveKeysChange={setActiveKeys}
          />
        </div>
      </main>

      {/* New Badge Celebration Toast */}
      {unlockedCompanion && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 rounded-3xl bg-white border-2 border-[#ffbe76] p-4 shadow-lg flex items-center gap-3.5"
        >
          <CompanionAvatar companion={unlockedCompanion} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#6ab04c]">New Woodland Badge!</div>
            <div className="font-display font-bold text-base text-[#30336b] truncate">
              {unlockedCompanion.badgeTitle}
            </div>
            <button
              type="button"
              onClick={() => {
                dismissNewBadge();
                setAlbumOpen(true);
              }}
              className="mt-1 text-xs font-bold text-[#22a6b3] underline underline-offset-2"
            >
              Open Badge Album
            </button>
          </div>
          <button
            type="button"
            onClick={dismissNewBadge}
            aria-label="Dismiss badge notification"
            className="w-9 h-9 rounded-xl bg-[#FAF4EC] flex items-center justify-center text-[#30336b]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <BadgeAlbumModal
        isOpen={albumOpen}
        progress={progress}
        onClose={() => setAlbumOpen(false)}
        onResetProgress={resetProgress}
      />

      <OfflineIndicator />
    </div>
  );
}
