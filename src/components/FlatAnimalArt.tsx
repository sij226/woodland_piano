import React from 'react';

interface FlatAnimalArtProps {
  id: string;
  className?: string;
}

export const FlatAnimalArt: React.FC<FlatAnimalArtProps> = ({ id, className = 'w-full h-full' }) => {
  switch (id) {
    case 'barnaby':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          {/* Soft ground shape */}
          <ellipse cx="60" cy="102" rx="34" ry="6" fill="#F2E8DC" />
          {/* Ears */}
          <circle cx="36" cy="34" r="11" fill="#E59853" />
          <circle cx="36" cy="34" r="5.5" fill="#FFBE76" />
          <circle cx="84" cy="34" r="11" fill="#E59853" />
          <circle cx="84" cy="34" r="5.5" fill="#FFBE76" />
          {/* Body */}
          <path d="M32 82 C32 62, 88 62, 88 82 L88 96 C88 100, 84 102, 80 102 L40 102 C36 102, 32 100, 32 96 Z" fill="#E59853" />
          <ellipse cx="60" cy="86" rx="16" ry="13" fill="#FFBE76" />
          {/* Head */}
          <rect x="33" y="28" width="54" height="44" rx="22" fill="#FFBE76" />
          {/* Snout */}
          <ellipse cx="60" cy="56" rx="13" ry="10" fill="#FFFDF9" />
          <ellipse cx="60" cy="53" rx="5.5" ry="3.8" fill="#30336B" />
          <path d="M56 59 Q60 63 64 59" stroke="#30336B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Eyes & cheeks */}
          <circle cx="46" cy="46" r="3" fill="#30336B" />
          <circle cx="74" cy="46" r="3" fill="#30336B" />
          <circle cx="40" cy="53" r="4" fill="#FF7979" opacity="0.55" />
          <circle cx="80" cy="53" r="4" fill="#FF7979" opacity="0.55" />
          {/* Meadow green scarf */}
          <rect x="37" y="66" width="46" height="10" rx="5" fill="#6AB04C" />
          <path d="M68 72 L78 72 L81 88 L69 88 Z" fill="#589A3D" />
          {/* Little paws */}
          <circle cx="42" cy="96" r="6" fill="#30336B" />
          <circle cx="78" cy="96" r="6" fill="#30336B" />
        </svg>
      );

    case 'clover':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          <ellipse cx="60" cy="103" rx="30" ry="6" fill="#F2E8DC" />
          {/* Long flat ears */}
          <rect x="40" y="14" width="14" height="36" rx="7" transform="rotate(-8 47 32)" fill="#D8E2EA" />
          <rect x="43" y="19" width="7" height="24" rx="3.5" transform="rotate(-8 47 32)" fill="#FF7979" opacity="0.65" />
          <rect x="66" y="14" width="14" height="36" rx="7" transform="rotate(8 73 32)" fill="#E7EEF3" />
          <rect x="70" y="19" width="7" height="24" rx="3.5" transform="rotate(8 73 32)" fill="#FF7979" opacity="0.65" />
          {/* Body */}
          <path d="M38 78 C38 62, 82 62, 82 78 L84 97 C84 100, 81 102, 77 102 L43 102 C39 102, 36 100, 36 97 Z" fill="#E7EEF3" />
          <ellipse cx="60" cy="87" rx="13" ry="12" fill="#FFFDF9" />
          {/* Fluffy tail */}
          <circle cx="84" cy="91" r="7" fill="#95AFC0" />
          {/* Head */}
          <rect x="35" y="38" width="50" height="38" rx="19" fill="#E7EEF3" />
          {/* Face */}
          <circle cx="48" cy="54" r="3" fill="#30336B" />
          <circle cx="72" cy="54" r="3" fill="#30336B" />
          <circle cx="42" cy="60" r="4" fill="#FF7979" opacity="0.55" />
          <circle cx="78" cy="60" r="4" fill="#FF7979" opacity="0.55" />
          <polygon points="57,59 63,59 60,63" fill="#FF7979" />
          <path d="M56 65 Q60 68 64 65" stroke="#30336B" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Green bow ribbon */}
          <polygon points="50,72 60,77 50,82" fill="#6AB04C" />
          <polygon points="70,72 60,77 70,82" fill="#6AB04C" />
          <circle cx="60" cy="77" r="3.5" fill="#F9CA24" />
        </svg>
      );

    case 'pip':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          <ellipse cx="60" cy="103" rx="34" ry="6" fill="#F2E8DC" />
          {/* Sweeping flat fox tail */}
          <path d="M68 94 C94 94, 102 74, 94 58 C86 64, 80 76, 68 84 Z" fill="#FF7979" />
          <path d="M94 58 C97 64, 98 70, 95 75 C90 72, 88 67, 94 58 Z" fill="#FFFDF9" />
          {/* Pointed ears */}
          <polygon points="34,44 40,20 55,36" fill="#FF7979" />
          <polygon points="38,40 42,26 51,36" fill="#30336B" />
          <polygon points="86,44 80,20 65,36" fill="#FF7979" />
          <polygon points="82,40 78,26 69,36" fill="#30336B" />
          {/* Body */}
          <path d="M40 72 L80 72 L84 99 C84 101, 82 102, 79 102 L41 102 C38 102, 36 101, 36 99 Z" fill="#FF7979" />
          <path d="M48 72 L72 72 L68 98 L52 98 Z" fill="#FFFDF9" />
          {/* Head */}
          <path d="M32 48 C32 36, 88 36, 88 48 C88 62, 72 72, 60 72 C48 72, 32 62, 32 48 Z" fill="#FF7979" />
          {/* White cheek patches */}
          <path d="M33 52 C42 52, 52 60, 60 71 C46 71, 35 63, 33 52 Z" fill="#FFFDF9" />
          <path d="M87 52 C78 52, 68 60, 60 71 C74 71, 85 63, 87 52 Z" fill="#FFFDF9" />
          {/* Eyes & nose */}
          <circle cx="48" cy="51" r="2.8" fill="#30336B" />
          <circle cx="72" cy="51" r="2.8" fill="#30336B" />
          <circle cx="60" cy="68" r="3.8" fill="#30336B" />
          {/* Yellow neckerchief */}
          <polygon points="48,72 72,72 60,82" fill="#F9CA24" />
          {/* Paws */}
          <rect x="44" y="96" width="9" height="6" rx="3" fill="#30336B" />
          <rect x="67" y="96" width="9" height="6" rx="3" fill="#30336B" />
        </svg>
      );

    case 'hazel':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          <ellipse cx="60" cy="102" rx="34" ry="6" fill="#F2E8DC" />
          {/* Geometric spiky shell */}
          <path d="M24 86 C24 40, 96 40, 96 86 Z" fill="#30336B" />
          {/* Layered flat spikes */}
          <polygon points="28,64 20,54 35,50" fill="#30336B" />
          <polygon points="40,48 38,34 52,40" fill="#30336B" />
          <polygon points="56,42 62,28 70,42" fill="#30336B" />
          <polygon points="75,47 86,36 86,52" fill="#30336B" />
          <polygon points="88,62 100,56 94,72" fill="#30336B" />
          {/* Teal accent band */}
          <path d="M30 86 C30 52, 90 52, 90 86 Z" fill="#22A6B3" opacity="0.28" />
          {/* Face & belly */}
          <path d="M36 86 C36 58, 84 58, 84 86 C84 94, 74 98, 60 98 C46 98, 36 94, 36 86 Z" fill="#FFBE76" />
          <ellipse cx="60" cy="86" rx="18" ry="10" fill="#FFFDF9" opacity="0.7" />
          {/* Ears */}
          <circle cx="40" cy="60" r="6" fill="#FFBE76" />
          <circle cx="40" cy="60" r="3" fill="#FF7979" />
          <circle cx="80" cy="60" r="6" fill="#FFBE76" />
          <circle cx="80" cy="60" r="3" fill="#FF7979" />
          {/* Eyes & nose */}
          <circle cx="50" cy="73" r="2.8" fill="#30336B" />
          <circle cx="70" cy="73" r="2.8" fill="#30336B" />
          <circle cx="60" cy="79" r="3.5" fill="#FF7979" />
          {/* Golden star chime */}
          <polygon points="88,82 91,88 98,89 93,93 94,100 88,96 82,100 83,93 78,89 85,88" fill="#F9CA24" />
        </svg>
      );

    case 'pippin':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          {/* Meadow green branch */}
          <rect x="18" y="92" width="84" height="8" rx="4" fill="#6AB04C" />
          <ellipse cx="92" cy="88" rx="8" ry="4" transform="rotate(-25 92 88)" fill="#6AB04C" />
          {/* Owl body */}
          <rect x="33" y="30" width="54" height="64" rx="27" fill="#30336B" />
          {/* Ear tufts */}
          <polygon points="36,36 32,20 48,30" fill="#30336B" />
          <polygon points="84,36 88,20 72,30" fill="#30336B" />
          {/* Wings */}
          <path d="M33 52 C24 58, 24 80, 36 86 L36 52 Z" fill="#22A6B3" />
          <path d="M87 52 C96 58, 96 80, 84 86 L84 52 Z" fill="#22A6B3" />
          {/* Warm chest */}
          <ellipse cx="60" cy="73" rx="18" ry="18" fill="#FFBE76" />
          <path d="M51 70 Q55 74 59 70 M61 70 Q65 74 69 70 M55 79 Q60 83 65 79" stroke="#30336B" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Big geometric owl eyes */}
          <circle cx="48" cy="46" r="11" fill="#FFFDF9" />
          <circle cx="72" cy="46" r="11" fill="#FFFDF9" />
          <circle cx="48" cy="46" r="6" fill="#F9CA24" />
          <circle cx="72" cy="46" r="6" fill="#F9CA24" />
          <circle cx="48" cy="46" r="3" fill="#30336B" />
          <circle cx="72" cy="46" r="3" fill="#30336B" />
          {/* Beak */}
          <polygon points="56,52 64,52 60,59" fill="#FF7979" />
          {/* Feet */}
          <rect x="46" y="90" width="6" height="5" rx="2" fill="#F9CA24" />
          <rect x="68" y="90" width="6" height="5" rx="2" fill="#F9CA24" />
        </svg>
      );

    case 'maple':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" fill="#FFFDF9" />
          <ellipse cx="60" cy="103" rx="34" ry="6" fill="#F2E8DC" />
          {/* Ears */}
          <ellipse cx="38" cy="30" rx="10" ry="5.5" transform="rotate(-30 38 30)" fill="#FFBE76" />
          <ellipse cx="82" cy="30" rx="10" ry="5.5" transform="rotate(30 82 30)" fill="#FFBE76" />
          <ellipse cx="38" cy="30" rx="5.5" ry="2.8" transform="rotate(-30 38 30)" fill="#FF7979" opacity="0.7" />
          <ellipse cx="82" cy="30" rx="5.5" ry="2.8" transform="rotate(30 82 30)" fill="#FF7979" opacity="0.7" />
          {/* Body */}
          <rect x="34" y="66" width="52" height="28" rx="14" fill="#FFBE76" />
          {/* Flat white fawn spots */}
          <circle cx="46" cy="76" r="3.2" fill="#FFFDF9" />
          <circle cx="56" cy="73" r="2.6" fill="#FFFDF9" />
          <circle cx="73" cy="78" r="3.2" fill="#FFFDF9" />
          {/* Legs */}
          <rect x="42" y="88" width="6" height="14" rx="3" fill="#E59853" />
          <rect x="72" y="88" width="6" height="14" rx="3" fill="#E59853" />
          <rect x="42" y="98" width="6" height="4" rx="2" fill="#30336B" />
          <rect x="72" y="98" width="6" height="4" rx="2" fill="#30336B" />
          {/* Neck & Head */}
          <rect x="52" y="46" width="16" height="24" rx="8" fill="#FFBE76" />
          <rect x="40" y="25" width="40" height="30" rx="15" fill="#FFBE76" />
          {/* Snout */}
          <ellipse cx="60" cy="48" rx="10" ry="7" fill="#FFFDF9" />
          <circle cx="60" cy="46" r="3.2" fill="#30336B" />
          <circle cx="49" cy="39" r="2.7" fill="#30336B" />
          <circle cx="71" cy="39" r="2.7" fill="#30336B" />
          {/* Teal collar & yellow bell */}
          <rect x="50" y="62" width="20" height="5" rx="2.5" fill="#22A6B3" />
          <circle cx="60" cy="69" r="4.5" fill="#F9CA24" />
        </svg>
      );
  }
};
