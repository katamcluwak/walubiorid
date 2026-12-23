import zlib from 'zlib';

/**
 * Membangun header Content-Security-Policy (CSP) yang ketat tanpa 'unsafe-eval'.
 * Pada mode produksi, 'unsafe-inline' juga dihapus dari script-src.
 */
export function buildCspHeader(isProduction = false) {
  const scriptSrc = isProduction
    ? "script-src 'self'"
    : "script-src 'self' 'unsafe-inline'";
  const imgSrc = isProduction
    ? "img-src 'self' data: blob: https:"
    : "img-src 'self' data: blob: https: http:";
  const connectSrc = isProduction
    ? "connect-src 'self' https: wss:"
    : "connect-src 'self' https: http: ws: wss:";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    imgSrc,
    "media-src 'self' data: blob: https:",
    "frame-src 'self' https://www.youtube.com https://youtube.com",
    connectSrc
  ].join('; ');
}

/**
 * Middleware Express untuk menyisipkan header keamanan HTTP dan CSP.
 */
export function securityHeadersMiddleware(isProduction = process.env.NODE_ENV === 'production') {
  const cspHeader = buildCspHeader(Boolean(isProduction));

  return (req, res, next) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', cspHeader);
    next();
  };
}

/**
 * Middleware kompresi Gzip asinkron agar tidak memblokir event loop Node.js.
 */
export function asyncGzipMiddleware() {
  return (req, res, next) => {
    const acceptEncoding = String(req.headers?.['accept-encoding'] || '').toLowerCase();
    if (!acceptEncoding.includes('gzip')) {
      return next();
    }

    const originalSend = res.send;
    res.send = function (body) {
      if (this.headersSent || this.getHeader('Content-Encoding')) {
        return originalSend.call(this, body);
      }

      const contentType = String(this.getHeader('Content-Type') || '');
      const isCompressible = !contentType || /json|text|javascript|css|xml|html/i.test(contentType);

      if (isCompressible && body !== undefined && body !== null) {
        try {
          let payload = body;
          if (typeof body === 'object' && !Buffer.isBuffer(body)) {
            payload = JSON.stringify(body);
            if (!this.getHeader('Content-Type')) {
              this.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
          }

          if (typeof payload === 'string' || Buffer.isBuffer(payload)) {
            const buffer = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
            if (buffer.length > 1024) {
              if (typeof payload === 'string' && !this.getHeader('Content-Type')) {
                this.setHeader('Content-Type', 'text/html; charset=utf-8');
              }
              zlib.gzip(buffer, { level: 6 }, (err, compressed) => {
                if (this.headersSent || this.writableEnded) {
                  return;
                }
                if (err || !compressed) {
                  originalSend.call(this, payload);
                  return;
                }
                this.setHeader('Content-Encoding', 'gzip');
                this.setHeader('Vary', 'Accept-Encoding');
                this.removeHeader('Content-Length');
                originalSend.call(this, compressed);
              });
              return this;
            }
          }
        } catch {
          // Fallback ke respons uncompressed jika serialisasi/gzip gagal
        }
      }

      return originalSend.call(this, body);
    };

    next();
  };
}
