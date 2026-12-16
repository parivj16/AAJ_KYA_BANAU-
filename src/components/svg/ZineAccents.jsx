import React from 'react';

export function DoodleUnderline({ className = 'w-40 h-4', color = '#D94E34' }) {
  return (
    <svg
      viewBox="0 0 180 18"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 12C38 5 76 4 114 9C142 13 162 8 176 5"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M14 15C52 10 92 9 138 12"
        stroke="#1A1A1A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
    </svg>
  );
}

export function DietaryDot({ type = 'veg', size = 'md' }) {
  const isVeg = type === 'veg';
  const isEgg = type === 'egg';
  const dotColor = isVeg ? '#2E8B57' : isEgg ? '#E59400' : '#D94E34';
  const label = isVeg ? 'Veg' : isEgg ? 'Eggetarian' : 'Non-Veg';
  const boxClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const dotClass = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <span
      title={label}
      className={`inline-flex items-center justify-center ${boxClass} border-2 bg-cream rounded-[4px] shrink-0`}
      style={{ borderColor: dotColor }}
    >
      <span
        className={`${dotClass} rounded-full`}
        style={{ backgroundColor: dotColor }}
      />
    </span>
  );
}

export function CurvedArrowSvg({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 10C18 8 31 15 34 35"
        stroke="#1A1A1A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M27 29L34.5 37L40 27"
        stroke="#1A1A1A"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
