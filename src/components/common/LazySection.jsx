import React, { useState, useEffect, useRef } from 'react';

/**
 * LazySection
 * ─────────────────────────────────────────────────────────────────────────────
 * Pembungkus On-Demand (Scroll-Triggered Viewport Mounting)
 * Memastikan komponen di bawah lipatan layar (below-the-fold) seperti
 * LowerSection, StatsBar, MajelisLogos, dan Footer HANYA diunduh dan dirender
 * ketika pengguna mulai menggulir layar mendekati lokasinya.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export default function LazySection({
  children,
  fallback = null,
  rootMargin = '350px 0px',
  minHeight = '280px',
  className = ''
}) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    // Jika peramban lawas tidak mendukung IntersectionObserver, langsung tampilkan
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        root: null,
        rootMargin,
        threshold: 0.01
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [rootMargin]);

  return (
    <div
      ref={containerRef}
      className={`cv-auto ${className}`}
      style={!isVisible ? { minHeight } : undefined}
    >
      {isVisible ? children : (fallback || <div style={{ minHeight }} className="w-full flex items-center justify-center bg-transparent" />)}
    </div>
  );
}
