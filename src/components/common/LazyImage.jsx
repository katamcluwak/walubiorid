import React, { useState } from 'react';

export default function LazyImage({
  src,
  alt = '',
  className = '',
  aspectRatio = 'aspect-16/10',
  fallbackSrc = 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop',
  onClick,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden bg-gray-100 ${aspectRatio} ${className} ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Shimmer Placeholder while loading */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 shimmer-bg transition-opacity duration-300" />
      )}

      <img
        src={hasError ? fallbackSrc : (src || fallbackSrc)}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setHasError(true);
          setIsLoaded(true);
        }}
        className={`w-full h-full object-cover transition-all duration-500 ${
          isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
        {...props}
      />
    </div>
  );
}
