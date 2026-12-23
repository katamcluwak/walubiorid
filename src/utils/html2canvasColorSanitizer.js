const MODERN_COLOR_FN_RE = /(color-mix|oklch|oklab|lch|lab|color)\(/gi;

function hasModernColorFn(value) {
  if (!value || typeof value !== 'string') return false;
  MODERN_COLOR_FN_RE.lastIndex = 0;
  return MODERN_COLOR_FN_RE.test(value);
}

function createCanvasColorResolver() {
  const cache = new Map();
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  return function resolveColorToRgba(expr) {
    if (!expr) return 'rgba(0, 0, 0, 0)';
    const key = String(expr).trim();
    if (cache.has(key)) return cache.get(key);

    if (!ctx || key.includes('var(')) {
      cache.set(key, 'transparent');
      return 'transparent';
    }

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const alpha = Math.round((a / 255) * 1000) / 1000;
    const rgba = alpha >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
    cache.set(key, rgba);
    return rgba;
  };
}

/**
 * Replaces nested CSS Color 4 expressions (oklch, oklab, color-mix, etc.)
 * using balanced parenthesis scanning so nested expressions resolve cleanly.
 */
export function replaceModernColorFunctions(input, resolveColor) {
  if (!hasModernColorFn(input)) return input;
  MODERN_COLOR_FN_RE.lastIndex = 0;

  let out = '';
  let cursor = 0;

  while (cursor < input.length) {
    MODERN_COLOR_FN_RE.lastIndex = cursor;
    const match = MODERN_COLOR_FN_RE.exec(input);
    if (!match) {
      out += input.slice(cursor);
      break;
    }

    const start = match.index;
    out += input.slice(cursor, start);

    // Walk balanced parentheses starting at the opening '(' of the matched function
    let pos = start + match[0].length;
    let depth = 1;
    while (pos < input.length && depth > 0) {
      if (input[pos] === '(') depth += 1;
      else if (input[pos] === ')') depth -= 1;
      pos += 1;
    }

    const fullExpr = input.slice(start, pos);
    out += resolveColor(fullExpr);
    cursor = pos;
  }

  return out;
}

function wrapGetComputedStyle(targetWindow, resolveColor) {
  if (!targetWindow || typeof targetWindow.getComputedStyle !== 'function') {
    return () => {};
  }

  const original = targetWindow.getComputedStyle;
  targetWindow.getComputedStyle = function sanitizedGetComputedStyle(elt, pseudoElt) {
    const rawStyle = original.call(this, elt, pseudoElt);
    if (!rawStyle) return rawStyle;

    return new Proxy(rawStyle, {
      get(target, prop) {
        if (prop === 'getPropertyValue') {
          return (cssProp) => {
            const val = target.getPropertyValue(cssProp);
            return hasModernColorFn(val) ? replaceModernColorFunctions(val, resolveColor) : val;
          };
        }
        const value = target[prop];
        if (typeof value === 'function') {
          return value.bind(target);
        }
        if (typeof value === 'string' && hasModernColorFn(value)) {
          return replaceModernColorFunctions(value, resolveColor);
        }
        return value;
      }
    });
  };

  return () => {
    targetWindow.getComputedStyle = original;
  };
}

/**
 * Temporarily wraps getComputedStyle during html2canvas capture so ALL CSS Color 4
 * values (oklch, oklab, color-mix, etc.) on any DOM/pseudo element convert cleanly to rgb/rgba.
 */
export async function runWithSanitizedComputedColors(taskFn) {
  const resolveColor = createCanvasColorResolver();
  const restoreMain = wrapGetComputedStyle(window, resolveColor);
  try {
    return await taskFn(resolveColor);
  } finally {
    restoreMain();
  }
}

/**
 * Sanitizes stylesheets and getComputedStyle inside html2canvas's cloned document.
 */
export function sanitizeClonedDocumentForHtml2Canvas(clonedDoc, resolveColor) {
  if (!clonedDoc) return;
  const resolver = resolveColor || createCanvasColorResolver();

  if (clonedDoc.defaultView && clonedDoc.defaultView !== window) {
    wrapGetComputedStyle(clonedDoc.defaultView, resolver);
  }

  // Replace modern color functions in cloned inline <style> blocks
  clonedDoc.querySelectorAll('style').forEach((styleEl) => {
    if (styleEl.textContent && hasModernColorFn(styleEl.textContent)) {
      styleEl.textContent = replaceModernColorFunctions(styleEl.textContent, resolver);
    }
  });
}
