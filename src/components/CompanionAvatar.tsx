import React from 'react';
import { WoodlandCompanion } from '../data/badges';
import { FlatAnimalArt } from './FlatAnimalArt';

interface CompanionAvatarProps {
  companion: WoodlandCompanion;
  size?: 'sm' | 'md' | 'lg';
  locked?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-12 h-12 rounded-2xl',
  md: 'w-20 h-20 rounded-2xl',
  lg: 'w-24 h-24 sm:w-28 sm:h-28 rounded-3xl',
};

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  companion,
  size = 'md',
  locked = false,
  className = '',
}) => {
  return (
    <div
      role="img"
      aria-label={`${companion.name} — ${companion.badgeTitle}`}
      className={`relative overflow-hidden bg-white border border-[#E5DDD3] shrink-0 flex items-center justify-center p-1 ${SIZE_CLASSES[size]} ${
        locked ? 'grayscale opacity-50' : ''
      } ${className}`}
    >
      <FlatAnimalArt id={companion.id} className="w-full h-full rounded-xl" />
    </div>
  );
};
