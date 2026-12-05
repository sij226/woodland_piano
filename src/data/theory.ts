export interface ScaleDef {
  id: string;
  name: string;
  mood: string;
  description: string;
  notes: string[];
}

export interface TriadDef {
  id: string;
  name: string;
  mood: string;
  description: string;
  notes: [string, string, string];
  roleLabels: [string, string, string];
}

export const SCALES: ScaleDef[] = [
  {
    id: 'c-major',
    name: 'C Major Scale',
    mood: 'Bright & Sunny',
    description: 'Walk up all 8 white keys from C4 to C5—the happiest beginner staircase!',
    notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
  },
  {
    id: 'c-pentatonic',
    name: 'C Pentatonic Scale',
    mood: 'Playful & Storylike',
    description: 'Five magical notes (C, D, E, G, A, C) that always sound lovely in any order.',
    notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'],
  },
  {
    id: 'g-major',
    name: 'G Major Scale',
    mood: 'Breezy & Royal',
    description: 'Starts on G4 and hops onto one shiny black key (F#5) before reaching G5.',
    notes: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'],
  },
  {
    id: 'f-major',
    name: 'F Major Scale',
    mood: 'Warm Meadow',
    description: 'Starts on F4 and borrows the A#4 (Bb) black key for a gentle meadow sound.',
    notes: ['F4', 'G4', 'A4', 'A#4', 'C5', 'D5', 'E5', 'F5'],
  },
];

export const TRIADS: TriadDef[] = [
  {
    id: 'c-major-triad',
    name: 'C Major Triad',
    mood: 'Happy Home Chord',
    description: 'Press C, E, and G together—skipping one white key between each finger!',
    notes: ['C4', 'E4', 'G4'],
    roleLabels: ['Root (C)', 'Middle (E)', 'Top (G)'],
  },
  {
    id: 'f-major-triad',
    name: 'F Major Triad',
    mood: 'Warm & Open',
    description: 'A cozy three-note lift using F, A, and C.',
    notes: ['F4', 'A4', 'C5'],
    roleLabels: ['Root (F)', 'Middle (A)', 'Top (C)'],
  },
  {
    id: 'g-major-triad',
    name: 'G Major Triad',
    mood: 'Excited & Ready',
    description: 'G, B, and D love to lead back home to C Major.',
    notes: ['G4', 'B4', 'D5'],
    roleLabels: ['Root (G)', 'Middle (B)', 'Top (D)'],
  },
  {
    id: 'a-minor-triad',
    name: 'A Minor Triad',
    mood: 'Gentle & Dreamy',
    description: 'Play A, C, and E together to hear a softer, storybook minor chord.',
    notes: ['A4', 'C5', 'E5'],
    roleLabels: ['Root (A)', 'Middle (C)', 'Top (E)'],
  },
  {
    id: 'd-minor-triad',
    name: 'D Minor Triad',
    mood: 'Mysterious Forest',
    description: 'D, F, and A create a thoughtful minor sound on white keys.',
    notes: ['D4', 'F4', 'A4'],
    roleLabels: ['Root (D)', 'Middle (F)', 'Top (A)'],
  },
];

export function detectChordName(pressedIds: string[]): string | null {
  if (pressedIds.length < 3) return null;
  const pitchClasses = new Set(pressedIds.map((id) => id.replace(/[0-9]/g, '')));
  const checks: Array<{ name: string; notes: string[] }> = [
    { name: 'C Major Triad', notes: ['C', 'E', 'G'] },
    { name: 'F Major Triad', notes: ['F', 'A', 'C'] },
    { name: 'G Major Triad', notes: ['G', 'B', 'D'] },
    { name: 'A Minor Triad', notes: ['A', 'C', 'E'] },
    { name: 'D Minor Triad', notes: ['D', 'F', 'A'] },
    { name: 'E Minor Triad', notes: ['E', 'G', 'B'] },
  ];
  for (const chord of checks) {
    if (chord.notes.every((n) => pitchClasses.has(n))) {
      return chord.name;
    }
  }
  return null;
}
