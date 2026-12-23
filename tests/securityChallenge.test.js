import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';

import {
  createChallenge,
  verifyChallenge,
  solvePowForTest
} from '../server/securityChallenge.js';
import {
  buildCspHeader,
  securityHeadersMiddleware,
  asyncGzipMiddleware
} from '../server/httpMiddleware.js';

function createMockRes(onSend) {
  const headers = {};
  return {
    headers,
    headersSent: false,
    writableEnded: false,
    setHeader(key, value) {
      headers[key.toLowerCase()] = value;
    },
    getHeader(key) {
      return headers[key.toLowerCase()];
    },
    removeHeader(key) {
      delete headers[key.toLowerCase()];
    },
    send(body) {
      this.sentBody = body;
      if (onSend) onSend(body, this);
      return this;
    }
  };
}

test('createChallenge and verifyChallenge succeed once for valid PoW and reject replay', () => {
  const normal = createChallenge({ purpose: 'login', difficulty: 'normal', ip: '192.0.2.10' });
  assert.equal(normal.difficultyBits, 11);
  assert.ok(normal.challengeId && normal.salt && normal.signature);

  const nonce = solvePowForTest(normal.salt, normal.difficultyBits);
  const digest = crypto.createHash('sha256').update(`${normal.salt}:${nonce}`, 'utf8').digest();
  assert.equal(digest[0], 0);
  assert.equal(digest[1] >> 5, 0);

  const firstCheck = verifyChallenge({
    challengeId: normal.challengeId,
    nonce,
    signature: normal.signature,
    purpose: 'login',
    ip: '192.0.2.10'
  });
  assert.equal(firstCheck.valid, true);

  const replayCheck = verifyChallenge({
    challengeId: normal.challengeId,
    nonce,
    signature: normal.signature,
    purpose: 'login',
    ip: '192.0.2.10'
  });
  assert.equal(replayCheck.valid, false);
  assert.ok(typeof replayCheck.error === 'string' && replayCheck.error.length > 0);

  const strict = createChallenge({ purpose: 'aspiration', difficulty: 'strict', ip: '192.0.2.11' });
  assert.equal(strict.difficultyBits, 15);
  const strictNonce = solvePowForTest(strict.salt, strict.difficultyBits);
  const strictCheck = verifyChallenge({
    challengeId: strict.challengeId,
    nonce: strictNonce,
    signature: strict.signature,
    purpose: 'aspiration',
    ip: '192.0.2.11'
  });
  assert.equal(strictCheck.valid, true);
});

test('verifyChallenge rejects wrong nonce, tampered signature, and purpose mismatch', () => {
  // 1. Wrong nonce (ensure chosen wrongNonce does not accidentally satisfy PoW)
  const c1 = createChallenge({ purpose: 'login', difficulty: 'normal', ip: '127.0.0.1' });
  let wrongNonce = 'bad-nonce-0';
  for (let i = 0; i < 20; i++) {
    const candidate = `bad-nonce-${i}`;
    const h = crypto.createHash('sha256').update(`${c1.salt}:${candidate}`, 'utf8').digest();
    if (h[0] !== 0 || (h[1] >> 5) !== 0) {
      wrongNonce = candidate;
      break;
    }
  }
  const wrongNonceRes = verifyChallenge({
    challengeId: c1.challengeId,
    nonce: wrongNonce,
    signature: c1.signature,
    purpose: 'login',
    ip: '127.0.0.1'
  });
  assert.equal(wrongNonceRes.valid, false);

  // 2. Tampered signature
  const c2 = createChallenge({ purpose: 'login', difficulty: 'normal', ip: '127.0.0.1' });
  const validNonce2 = solvePowForTest(c2.salt, c2.difficultyBits);
  const lastChar = c2.signature.slice(-1) === 'a' ? 'b' : 'a';
  const tamperedSig = c2.signature.slice(0, -1) + lastChar;
  const tamperedRes = verifyChallenge({
    challengeId: c2.challengeId,
    nonce: validNonce2,
    signature: tamperedSig,
    purpose: 'login',
    ip: '127.0.0.1'
  });
  assert.equal(tamperedRes.valid, false);

  // 3. Purpose mismatch
  const c3 = createChallenge({ purpose: 'login', difficulty: 'normal', ip: '127.0.0.1' });
  const validNonce3 = solvePowForTest(c3.salt, c3.difficultyBits);
  const purposeRes = verifyChallenge({
    challengeId: c3.challengeId,
    nonce: validNonce3,
    signature: c3.signature,
    purpose: 'aspiration',
    ip: '127.0.0.1'
  });
  assert.equal(purposeRes.valid, false);

  // 4. IP mismatch
  const c4 = createChallenge({ purpose: 'login', difficulty: 'normal', ip: '10.0.0.1' });
  const validNonce4 = solvePowForTest(c4.salt, c4.difficultyBits);
  const ipRes = verifyChallenge({
    challengeId: c4.challengeId,
    nonce: validNonce4,
    signature: c4.signature,
    purpose: 'login',
    ip: '10.0.0.2'
  });
  assert.equal(ipRes.valid, false);
});

test('verifyChallenge rejects expired challenge', () => {
  const expired = createChallenge({
    purpose: 'login',
    difficulty: 'normal',
    ip: '127.0.0.1',
    ttlMs: -1000
  });
  const nonce = solvePowForTest(expired.salt, expired.difficultyBits);
  const res = verifyChallenge({
    challengeId: expired.challengeId,
    nonce,
    signature: expired.signature,
    purpose: 'login',
    ip: '127.0.0.1'
  });
  assert.equal(res.valid, false);
  assert.ok(typeof res.error === 'string' && res.error.length > 0);
});

test('buildCspHeader omits unsafe-eval always and omits unsafe-inline in script-src when production=true', () => {
  const prodCsp = buildCspHeader(true);
  assert.equal(prodCsp.includes("'unsafe-eval'"), false);
  assert.equal(prodCsp.includes('challenges.cloudflare.com'), false);

  const prodDirectives = Object.fromEntries(
    prodCsp.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
      const idx = d.indexOf(' ');
      return [d.slice(0, idx), d.slice(idx + 1)];
    })
  );
  assert.equal(prodDirectives['script-src'], "'self'");
  assert.equal(prodDirectives['script-src'].includes("'unsafe-inline'"), false);
  assert.ok(prodDirectives['style-src']);
  assert.ok(prodDirectives['font-src']);
  assert.ok(prodDirectives['img-src']);
  assert.equal(/\bhttp:/.test(prodDirectives['img-src']), false);
  assert.ok(prodDirectives['media-src']);
  assert.ok(prodDirectives['frame-src']);
  assert.ok(prodDirectives['connect-src']);
  assert.equal(/\bhttp:/.test(prodDirectives['connect-src']), false);

  const devCsp = buildCspHeader(false);
  assert.equal(devCsp.includes("'unsafe-eval'"), false);
  const devScriptSrc = devCsp.split(';').map((s) => s.trim()).find((s) => s.startsWith('script-src '));
  assert.ok(devScriptSrc && devScriptSrc.includes("'self'") && devScriptSrc.includes("'unsafe-inline'"));

  const middleware = securityHeadersMiddleware(true);
  const res = createMockRes();
  let nextCalled = false;
  middleware({}, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(res.getHeader('Content-Security-Policy'), prodCsp);
  assert.equal(res.getHeader('X-Frame-Options'), 'SAMEORIGIN');
  assert.equal(res.getHeader('X-Content-Type-Options'), 'nosniff');
});

test('asyncGzipMiddleware compresses payloads > 1024 bytes asynchronously when Accept-Encoding includes gzip', async () => {
  const middleware = asyncGzipMiddleware();
  const largePayload = 'Walubi Dharma Portal Payload '.repeat(80); // > 1024 bytes
  assert.ok(Buffer.byteLength(largePayload) > 1024);

  let syncResolved = false;
  const sentBody = await new Promise((resolve) => {
    const res = createMockRes((body, r) => {
      assert.equal(syncResolved, true, 'gzip compression should complete asynchronously');
      assert.equal(r.getHeader('Content-Encoding'), 'gzip');
      assert.equal(r.getHeader('Vary'), 'Accept-Encoding');
      assert.equal(r.getHeader('Content-Length'), undefined);
      resolve(body);
    });

    middleware({ headers: { 'accept-encoding': 'gzip, deflate, br' } }, res, () => {
      res.send(largePayload);
      syncResolved = true;
    });
  });

  assert.ok(Buffer.isBuffer(sentBody));
  assert.equal(zlib.gunzipSync(sentBody).toString('utf8'), largePayload);

  // Small payload <= 1024 bytes should remain uncompressed
  const smallPayload = 'small payload';
  const smallRes = createMockRes();
  middleware({ headers: { 'accept-encoding': 'gzip' } }, smallRes, () => {
    smallRes.send(smallPayload);
  });
  assert.equal(smallRes.sentBody, smallPayload);
  assert.equal(smallRes.getHeader('Content-Encoding'), undefined);

  // Missing gzip in Accept-Encoding should remain uncompressed
  const noGzipRes = createMockRes();
  middleware({ headers: { 'accept-encoding': 'deflate' } }, noGzipRes, () => {
    noGzipRes.send(largePayload);
  });
  assert.equal(noGzipRes.sentBody, largePayload);
  assert.equal(noGzipRes.getHeader('Content-Encoding'), undefined);
});

test('asyncGzipMiddleware preserves text/html charset=utf-8 for string res.send without explicit Content-Type', async () => {
  const middleware = asyncGzipMiddleware();
  const largeHtml = `<html><body>${'<p>Walubi Dharma</p>'.repeat(100)}</body></html>`;
  assert.ok(Buffer.byteLength(largeHtml) > 1024);

  const sentBody = await new Promise((resolve) => {
    const res = createMockRes((body, r) => {
      assert.equal(r.getHeader('Content-Type'), 'text/html; charset=utf-8');
      assert.equal(r.getHeader('Content-Encoding'), 'gzip');
      resolve(body);
    });

    middleware({ headers: { 'accept-encoding': 'gzip' } }, res, () => {
      res.send(largeHtml);
    });
  });

  assert.ok(Buffer.isBuffer(sentBody));
  assert.equal(zlib.gunzipSync(sentBody).toString('utf8'), largeHtml);
});

test('asyncGzipMiddleware fallback on gzip error passes serialized string for object body and does not re-enter res.send', async (t) => {
  const middleware = asyncGzipMiddleware();
  const largeObj = { items: Array.from({ length: 100 }, (_, i) => ({ id: i, title: `Berita ${i}` })) };
  let sendCalls = 0;

  const gzipMock = t.mock.method(zlib, 'gzip', (_buf, _opts, cb) => {
    queueMicrotask(() => cb(new Error('Simulated zlib failure')));
  });

  try {
    const sentBody = await new Promise((resolve, reject) => {
      const res = createMockRes((body, r) => {
        if (typeof body === 'object' && !Buffer.isBuffer(body)) {
          // Simulate Express 4 originalSend(object) -> this.json(object) -> this.send(jsonString)
          r.send(JSON.stringify(body));
          return;
        }
        resolve(body);
      });

      middleware({ headers: { 'accept-encoding': 'gzip' } }, res, () => {
        const patchedSend = res.send;
        res.send = function (arg) {
          sendCalls += 1;
          if (sendCalls > 1) {
            reject(new Error('res.send was re-entered during gzip error fallback'));
            return this;
          }
          return patchedSend.call(this, arg);
        };
        res.send(largeObj);
      });
    });

    assert.equal(sendCalls, 1);
    assert.equal(typeof sentBody, 'string');
    assert.deepEqual(JSON.parse(sentBody), largeObj);
  } finally {
    gzipMock.mock.restore();
  }
});
