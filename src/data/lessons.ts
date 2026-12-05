export interface NoteLessonStage {
  id: string;
  title: string;
  subtitle: string;
  companionId: string;
  poolNoteIds: string[];
  questionCount: number;
  hintMode: 'glow' | 'none' | 'ear';
}

export const NOTE_LESSON_STAGES: NoteLessonStage[] = [
  {
    id: 'cde-meadow',
    title: 'Meet C, D, and E',
    subtitle: 'Find the three friendly starter keys around the two black keys',
    companionId: 'barnaby',
    poolNoteIds: ['C4', 'D4', 'E4', 'C5', 'D5', 'E5'],
    questionCount: 8,
    hintMode: 'glow',
  },
  {
    id: 'fga-grove',
    title: 'Explore F, G, A, and B',
    subtitle: 'Meet the four keys sitting around the group of three black keys',
    companionId: 'clover',
    poolNoteIds: ['F4', 'G4', 'A4', 'B4'],
    questionCount: 8,
    hintMode: 'glow',
  },
  {
    id: 'white-keys-quiz',
    title: 'White Key Detective',
    subtitle: 'No glowing hints—find any white key letter across the piano!',
    companionId: 'pip',
    poolNoteIds: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    questionCount: 10,
    hintMode: 'none',
  },
  {
    id: 'black-key-treasures',
    title: 'Black Key Treasures',
    subtitle: 'Discover sharp keys (C#, D#, F#, G#, A#) sitting above the white keys',
    companionId: 'hazel',
    poolNoteIds: ['C#4', 'D#4', 'F#4', 'G#4', 'A#4', 'C#5', 'F#5'],
    questionCount: 8,
    hintMode: 'none',
  },
  {
    id: 'ear-echo-owl',
    title: 'Pippin’s Listening Ear',
    subtitle: 'Listen closely to a mystery note and match its letter on C–G',
    companionId: 'pippin',
    poolNoteIds: ['C4', 'D4', 'E4', 'F4', 'G4'],
    questionCount: 8,
    hintMode: 'ear',
  },
];
