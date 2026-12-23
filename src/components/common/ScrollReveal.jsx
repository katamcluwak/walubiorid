import React, { useRef, useState, useEffect } from 'react';

/**
 * ScrollReveal Component
 * ============================================================
 * Menyembunyikan konten jika belum digulung ke layar (viewport).
 * Saat layar digulung ke atas (scrolled into view), konten muncul
 * secara dinamis dengan animasi transisi yang sangat halus.
 * ============================================================
 */
export default function ScrollReveal({
  children,
  className = '',
  threshold = 0.01,
  rootMargin = '0px 0px 80px 0px',
  direction = 'up', // 'up' | 'down' | 'left' | 'right' | 'zoom' | 'fade'
  delay = 0,
  duration = 720,
  once = true
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => (typeof IntersectionObserver === 'undefined'));

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const safeThreshold = Math.min(threshold, 0.02);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const viewportBottom = (window.innerHeight || 800) + 80;
        const alreadyInView = entry.boundingClientRect.top <= viewportBottom && entry.boundingClientRect.bottom >= -40;
        if (entry.isIntersecting || alreadyInView) {
          setIsVisible(true);
          if (once) {
            observer.unobserve(node);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold: safeThreshold,
        rootMargin
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, once]);

  const getTransform = () => {
    if (isVisible) return 'none';
    switch (direction) {
      case 'up':
        return 'translateY(36px)';
      case 'down':
        return 'translateY(-36px)';
      case 'left':
        return 'translateX(36px)';
      case 'right':
        return 'translateX(-36px)';
      case 'zoom':
        return 'scale(0.95) translateY(20px)';
      case 'fade':
        return 'none';
      default:
        return 'translateY(36px)';
    }
  };

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: getTransform(),
        transition: `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: isVisible ? 'auto' : 'opacity, transform'
      }}
      className={`scroll-reveal-box ${isVisible ? 'is-revealed' : 'is-hidden'} ${className}`}
    >
      {children}
    </div>
  );
}
