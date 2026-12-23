import React, { useState, useEffect, useRef, useMemo } from 'react';

/**
 * Parser string nilai statistik / metrik (contoh: "440.907+", "18.450+", "148.850+", "25 Tahun", "5Jt+", "1,000+")
 */
export function parseStatValue(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return { isNumeric: false, raw: String(raw ?? '') };
  }
  const str = String(raw).trim();
  const match = str.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!match) return { isNumeric: false, raw: str };

  const prefix = match[1];
  const numStr = match[2];
  const suffix = match[3];

  const hasComma = numStr.includes(',');
  const hasDot = numStr.includes('.');

  let cleanNumStr = numStr;
  let useLocaleSeparator = false;
  let separatorChar = '';

  if (hasComma && !hasDot) {
    cleanNumStr = numStr.replace(/,/g, '');
    useLocaleSeparator = true;
    separatorChar = ',';
  } else if (hasDot && !hasComma) {
    const parts = numStr.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      cleanNumStr = numStr.replace(/\./g, '');
      useLocaleSeparator = true;
      separatorChar = '.';
    }
  }

  const target = parseFloat(cleanNumStr);
  if (isNaN(target)) return { isNumeric: false, raw: str };

  return {
    isNumeric: true,
    prefix,
    target,
    suffix,
    useLocaleSeparator,
    separatorChar
  };
}

/**
 * Komponen Animasi Penghitung Angka Halus (Smooth Rolling Counter with Ease-Out)
 */
export default function AnimatedCounter({ value, isVisible = true, duration = 2000 }) {
  const parsed = useMemo(() => parseStatValue(value), [value]);
  const [displayValue, setDisplayValue] = useState(parsed.isNumeric ? 0 : value);
  const animRef = useRef(null);

  useEffect(() => {
    if (!parsed.isNumeric) {
      setDisplayValue(value);
      return;
    }

    if (!isVisible) {
      setDisplayValue(0);
      return;
    }

    const startTime = performance.now();
    const target = parsed.target;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing function: easeOutCubic untuk deselerasi yang sangat mulus
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;

      let formattedNumber = Math.round(current);
      if (parsed.useLocaleSeparator) {
        if (parsed.separatorChar === '.') {
          formattedNumber = formattedNumber.toLocaleString('id-ID');
        } else {
          formattedNumber = formattedNumber.toLocaleString('en-US');
        }
      }

      setDisplayValue(formattedNumber);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        let finalFormatted = target;
        if (parsed.useLocaleSeparator) {
          finalFormatted = parsed.separatorChar === '.' ? target.toLocaleString('id-ID') : target.toLocaleString('en-US');
        }
        setDisplayValue(finalFormatted);
      }
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isVisible, parsed, value, duration]);

  if (!parsed.isNumeric) {
    return <span>{value}</span>;
  }

  return (
    <span className="tabular-nums font-black tracking-tight inline-flex items-baseline">
      {parsed.prefix && <span>{parsed.prefix}</span>}
      <span>{displayValue}</span>
      {parsed.suffix && <span>{parsed.suffix}</span>}
    </span>
  );
}
