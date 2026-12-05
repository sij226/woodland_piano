export interface PianoKey {
  id: string;
  letter: string;
  shortLabel: string;
  octave: 4 | 5 | 6;
  midi: number;
  frequency: number;
  isBlack: boolean;
  whiteIndex: number; // 0..14 for white keys; for black keys, the white key index immediately to its left
  shortcut?: string;
}

const KEY_DEFS: Array<{
  id: string;
  letter: string;
  shortLabel: string;
  octave: 4 | 5 | 6;
  midi: number;
  isBlack: boolean;
  whiteIndex: number;
  shortcut?: string;
}> = [
  { id: 'C4', letter: 'C', shortLabel: 'C', octave: 4, midi: 60, isBlack: false, whiteIndex: 0, shortcut: 'a' },
  { id: 'C#4', letter: 'C#', shortLabel: 'C#', octave: 4, midi: 61, isBlack: true, whiteIndex: 0, shortcut: 'w' },
  { id: 'D4', letter: 'D', shortLabel: 'D', octave: 4, midi: 62, isBlack: false, whiteIndex: 1, shortcut: 's' },
  { id: 'D#4', letter: 'D#', shortLabel: 'D#', octave: 4, midi: 63, isBlack: true, whiteIndex: 1, shortcut: 'e' },
  { id: 'E4', letter: 'E', shortLabel: 'E', octave: 4, midi: 64, isBlack: false, whiteIndex: 2, shortcut: 'd' },
  { id: 'F4', letter: 'F', shortLabel: 'F', octave: 4, midi: 65, isBlack: false, whiteIndex: 3, shortcut: 'f' },
  { id: 'F#4', letter: 'F#', shortLabel: 'F#', octave: 4, midi: 66, isBlack: true, whiteIndex: 3, shortcut: 't' },
  { id: 'G4', letter: 'G', shortLabel: 'G', octave: 4, midi: 67, isBlack: false, whiteIndex: 4, shortcut: 'g' },
  { id: 'G#4', letter: 'G#', shortLabel: 'G#', octave: 4, midi: 68, isBlack: true, whiteIndex: 4, shortcut: 'y' },
  { id: 'A4', letter: 'A', shortLabel: 'A', octave: 4, midi: 69, isBlack: false, whiteIndex: 5, shortcut: 'h' },
  { id: 'A#4', letter: 'A#', shortLabel: 'A#', octave: 4, midi: 70, isBlack: true, whiteIndex: 5, shortcut: 'u' },
  { id: 'B4', letter: 'B', shortLabel: 'B', octave: 4, midi: 71, isBlack: false, whiteIndex: 6, shortcut: 'j' },
  { id: 'C5', letter: 'C', shortLabel: 'C', octave: 5, midi: 72, isBlack: false, whiteIndex: 7, shortcut: 'k' },
  { id: 'C#5', letter: 'C#', shortLabel: 'C#', octave: 5, midi: 73, isBlack: true, whiteIndex: 7, shortcut: 'o' },
  { id: 'D5', letter: 'D', shortLabel: 'D', octave: 5, midi: 74, isBlack: false, whiteIndex: 8, shortcut: 'l' },
  { id: 'D#5', letter: 'D#', shortLabel: 'D#', octave: 5, midi: 75, isBlack: true, whiteIndex: 8, shortcut: 'p' },
  { id: 'E5', letter: 'E', shortLabel: 'E', octave: 5, midi: 76, isBlack: false, whiteIndex: 9, shortcut: ';' },
  { id: 'F5', letter: 'F', shortLabel: 'F', octave: 5, midi: 77, isBlack: false, whiteIndex: 10 },
  { id: 'F#5', letter: 'F#', shortLabel: 'F#', octave: 5, midi: 78, isBlack: true, whiteIndex: 10 },
  { id: 'G5', letter: 'G', shortLabel: 'G', octave: 5, midi: 79, isBlack: false, whiteIndex: 11 },
  { id: 'G#5', letter: 'G#', shortLabel: 'G#', octave: 5, midi: 80, isBlack: true, whiteIndex: 11 },
  { id: 'A5', letter: 'A', shortLabel: 'A', octave: 5, midi: 81, isBlack: false, whiteIndex: 12 },
  { id: 'A#5', letter: 'A#', shortLabel: 'A#', octave: 5, midi: 82, isBlack: true, whiteIndex: 12 },
  { id: 'B5', letter: 'B', shortLabel: 'B', octave: 5, midi: 83, isBlack: false, whiteIndex: 13 },
  { id: 'C6', letter: 'C', shortLabel: 'C', octave: 6, midi: 84, isBlack: false, whiteIndex: 14 },
];

export const PIANO_KEYS: PianoKey[] = KEY_DEFS.map((k) => ({
  ...k,
  frequency: Number((440 * Math.pow(2, (k.midi - 69) / 12)).toFixed(3)),
}));

export const WHITE_KEYS = PIANO_KEYS.filter((k) => !k.isBlack);
export const BLACK_KEYS = PIANO_KEYS.filter((k) => k.isBlack);

export const KEY_BY_ID: Record<string, PianoKey> = Object.fromEntries(
  PIANO_KEYS.map((k) => [k.id, k])
);

export const KEY_BY_SHORTCUT: Record<string, PianoKey> = Object.fromEntries(
  PIANO_KEYS.filter((k) => Boolean(k.shortcut)).map((k) => [k.shortcut as string, k])
);
