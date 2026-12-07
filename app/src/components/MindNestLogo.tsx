import React from 'react';

interface MindNestLogoProps {
  className?: string;
}

export const MindNestLogo: React.FC<MindNestLogoProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="MindNest logo"
    >
      <path d="M10 27c0 7.5 6.3 13 14 13s14-5.5 14-13" />
      <path d="M13 31c3 2.5 7 3.8 11 3.8s8-1.3 11-3.8" />
      <path
        d="M24 27c-4.5-3.2-7-6.8-7-10.2 0-2.6 2-4.8 4.6-4.8 1.4 0 2.4.7 2.4 1.8 0-1.1 1-1.8 2.4-1.8 2.6 0 4.6 2.2 4.6 4.8 0 3.4-2.5 7-7 10.2z"
        fill="#C8D8C0"
        stroke="currentColor"
      />
      <path d="M24 12c2-3.5 5.5-5 9-4.5-.5 3.5-2.8 6.3-6.2 7" />
    </svg>
  );
};
