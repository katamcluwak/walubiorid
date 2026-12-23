import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createChallenge, verifyChallenge } from '../server/securityChallenge.js';
import { sha256Bytes, solveChallengePow } from '../src/utils/powSolver.js';

test('solveChallengePow produces a valid nonce accepted by server verifyChallenge', async () => {
  const challenge = createChallenge({
    purpose: 'login',
    difficulty: 'normal',
    ip: '127.0.0.1'
  });

  const nonce = await solveChallengePow(challenge.salt, challenge.difficultyBits);
  assert.equal(typeof nonce, 'number');
  assert.ok(Number.isInteger(nonce) && nonce >= 0);

  const verification = verifyChallenge({
    challengeId: challenge.challengeId,
    nonce,
    signature: challenge.signature,
    purpose: 'login',
    ip: '127.0.0.1'
  });

  assert.deepEqual(verification, { valid: true });
});

test('pure-JS SHA-256 fallback produces identical digest to node crypto when crypto.subtle is unavailable', async () => {
  const originalCryptoDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');

  Object.defineProperty(globalThis, 'crypto', {
    value: undefined,
    configurable: true,
    writable: true
  });

  try {
    const inputs = [
      '',
      'abc',
      'salt:0',
      'a'.repeat(55),
      'a'.repeat(56),
      'a'.repeat(64),
      'Namo Buddhaya 🙏 Verifikasi Keamanan WALUBI 2026 — utf8 multi-byte test!'
    ];

    for (const input of inputs) {
      const actualBytes = await sha256Bytes(input);
      assert.ok(actualBytes instanceof Uint8Array);
      assert.equal(actualBytes.length, 32);

      const expectedHex = crypto.createHash('sha256').update(input, 'utf8').digest('hex');
      const actualHex = Array.from(actualBytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      assert.equal(actualHex, expectedHex, `Digest mismatch for input length ${input.length}`);
    }
  } finally {
    if (originalCryptoDescriptor) {
      Object.defineProperty(globalThis, 'crypto', originalCryptoDescriptor);
    } else {
      delete globalThis.crypto;
    }
  }
});
