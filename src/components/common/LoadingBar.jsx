import React, { useEffect, useState } from 'react';

export default function LoadingBar({ triggerKey }) {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setLoading(true);
    setProgress(25);

    const t1 = setTimeout(() => setProgress(65), 100);
    const t2 = setTimeout(() => setProgress(90), 200);
    const t3 = setTimeout(() => setProgress(100), 350);
    const t4 = setTimeout(() => setLoading(false), 550);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [triggerKey]);

  if (!loading && progress === 100) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
      role="progressbar"
      aria-label="Memuat Halaman"
    >
      <div
        className="h-full bg-gradient-to-r from-red-600 via-amber-400 to-red-500 transition-all duration-300 ease-out shadow-[0_0_8px_rgba(220,38,38,0.7)]"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1
        }}
      />
    </div>
  );
}
