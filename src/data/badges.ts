export interface WoodlandCompanion {
  id: string;
  name: string;
  role: string;
  image: string;
  badgeTitle: string;
  badgeCriteria: string;
  greeting: string;
}

export const COMPANIONS: WoodlandCompanion[] = [
  {
    id: 'barnaby',
    name: 'Barnaby Bear',
    role: 'Piano Buddy',
    image: '/src/assets/images/badge_barnaby_bear_1796488759338.jpg',
    badgeTitle: 'First Melody Badge',
    badgeCriteria: 'Finish any song in Wait-for-Note Practice mode',
    greeting: 'Tap any key to hear our warm wooden piano!',
  },
  {
    id: 'clover',
    name: 'Clover Bunny',
    role: 'Note Finder',
    image: '/src/assets/images/badge_clover_bunny_1796488760398.jpg',
    badgeTitle: 'Note Explorer Badge',
    badgeCriteria: 'Complete your first Note Game stage',
    greeting: 'Ready to hop from C to D to E together?',
  },
  {
    id: 'pip',
    name: 'Pip Fox',
    role: 'Key Detective',
    image: '/src/assets/images/badge_pip_fox_1796488760217.jpg',
    badgeTitle: 'Sharp Ear Detective',
    badgeCriteria: 'Earn 3 stars on any Note Game or Song',
    greeting: 'Look closely at the key letters—you have got this!',
  },
  {
    id: 'hazel',
    name: 'Hazel Hedgehog',
    role: 'Chord Crafter',
    image: '/src/assets/images/badge_hazel_hedgehog_1796488759515.jpg',
    badgeTitle: 'Triad Builder Badge',
    badgeCriteria: 'Build or play 3 different Triads or Scales',
    greeting: 'Try pressing three glowing keys at once for a triad!',
  },
  {
    id: 'pippin',
    name: 'Pippin Owl',
    role: 'Maestro',
    image: '/src/assets/images/badge_pippin_owl_1796488760169.jpg',
    badgeTitle: 'Storybook Maestro',
    badgeCriteria: 'Learn 3 different songs from the Songbook',
    greeting: 'Listen first, then take your time finding each note.',
  },
  {
    id: 'maple',
    name: 'Maple Deer',
    role: 'Star Collector',
    image: '/src/assets/images/badge_maple_deer_1796488761136.jpg',
    badgeTitle: 'Golden Star Collector',
    badgeCriteria: 'Collect 15 total stars across games and songs',
    greeting: 'Every single note you play makes the meadow brighter!',
  },
];

export const COMPANION_BY_ID: Record<string, WoodlandCompanion> = Object.fromEntries(
  COMPANIONS.map((c) => [c.id, c])
);
