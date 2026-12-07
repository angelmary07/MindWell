import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  fallbackSrc,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [exhausted, setExhausted] = useState(false);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setExhausted(true);
    }
  };

  if (exhausted) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-container via-surface-container-low to-secondary-container dark:from-night-container dark:via-night-surface dark:to-night-container text-on-surface dark:text-on-night-surface p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-6 h-6 opacity-70" />
        {fallbackLabel ? (
          <span className="text-xs font-medium opacity-80">{fallbackLabel}</span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
};
