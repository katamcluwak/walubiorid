import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Check, RotateCw, AlertCircle } from 'lucide-react';
import { fetchSecurityChallengeApi } from '../../services/api';
import { solveChallengePow } from '../../utils/powSolver';

/**
 * CloudflareTurnstile.jsx
 * Komponen Verifikasi Interaktif lokal berbasis Server-Verified Proof-of-Work (SHA-256).
 */
const CloudflareTurnstile = forwardRef(function CloudflareTurnstile(
  {
    onVerify = () => {},
    error = '',
    resetKey = 0,
    className = '',
    autoVerify = false,
    mode = 'interactive',
    purpose = 'login'
  },
  ref
) {
  // Status: 'idle' | 'verifying' | 'success' | 'error'
  const [status, setStatus] = useState('idle');
  const [localError, setLocalError] = useState('');

  // Expose reset method to parent component via ref
  useImperativeHandle(ref, () => ({
    reset: () => {
      setStatus('idle');
      setLocalError('');
      onVerify(false, null);
    },
    verify: () => {
      handleTriggerVerification();
    }
  }));

  // Reset status when resetKey changes (e.g. user switches login tab)
  useEffect(() => {
    setStatus('idle');
    setLocalError('');
    onVerify(false, null);
  }, [resetKey]);

  // Handle clicking verification checkbox -> request server challenge & solve PoW
  const handleTriggerVerification = async () => {
    if (status === 'verifying' || status === 'success') return;

    setStatus('verifying');
    setLocalError('');

    try {
      const chRes = await fetchSecurityChallengeApi(purpose);
      if (!chRes?.success || !chRes.data) {
        setStatus('error');
        setLocalError(chRes?.error || 'Gagal memuat tantangan keamanan server. Klik untuk coba lagi.');
        onVerify(false, null);
        return;
      }

      const { challengeId, salt, difficultyBits, signature } = chRes.data;
      const nonce = await solveChallengePow(salt, difficultyBits);
      const challengePayload = { challengeId, nonce, signature };

      setStatus('success');
      onVerify(true, challengePayload);
    } catch (err) {
      setStatus('error');
      setLocalError(err?.message || 'Verifikasi keamanan gagal. Klik untuk mencoba ulang.');
      onVerify(false, null);
    }
  };

  // Auto-verify if mode === 'invisible' or autoVerify === true
  useEffect(() => {
    if ((mode === 'invisible' || autoVerify) && status === 'idle') {
      const timer = setTimeout(() => {
        handleTriggerVerification();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [mode, autoVerify, resetKey]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Cloudflare Widget Container */}
      <div
        className={`w-full bg-[#fafafa] hover:bg-white border rounded-xl p-3 sm:px-4 sm:py-3 flex items-center justify-between gap-3 shadow-2xs transition-all duration-200 select-none ${
          status === 'success'
            ? 'border-emerald-200 bg-emerald-50/20'
            : error
            ? 'border-rose-300 ring-2 ring-rose-500/10 bg-rose-50/30'
            : 'border-[#d1d5db] hover:border-gray-400'
        }`}
      >
        {/* Left Side: Clickable Checkbox & Human Verification Label */}
        <button
          type="button"
          onClick={handleTriggerVerification}
          role="checkbox"
          aria-checked={status === 'success'}
          className="flex-1 flex items-center gap-3 sm:gap-3.5 min-w-0 text-left cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-orange-500 rounded-md"
        >
          {/* Custom Checkbox Button */}
          <div
            className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
              status === 'success'
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs scale-105'
                : status === 'verifying'
                ? 'border-[#f38020] bg-white'
                : error
                ? 'border-rose-400 bg-white hover:border-rose-500'
                : 'border-gray-500 bg-white hover:border-gray-700'
            }`}
          >
            {status === 'idle' && null}

            {status === 'verifying' && (
              <div className="w-4 h-4 border-2 border-orange-200 border-t-[#f38020] rounded-full animate-spin" />
            )}

            {status === 'success' && (
              <Check className="w-5 h-5 text-white stroke-[3] animate-in zoom-in-75 duration-200" />
            )}

            {status === 'error' && (
              <RotateCw className="w-3.5 h-3.5 text-rose-600" />
            )}
          </div>

          {/* Verification Text */}
          <div className="leading-tight">
            <span className="text-xs sm:text-[13.5px] font-normal text-gray-800 tracking-tight block">
              {status === 'verifying' ? (
                <span className="text-gray-600 font-medium flex items-center gap-1.5">
                  <span>Memverifikasi bahwa Anda adalah manusia...</span>
                </span>
              ) : status === 'success' ? (
                <span className="text-emerald-800 font-semibold flex items-center gap-1.5">
                  <span>Sukses terverifikasi sebagai manusia</span>
                </span>
              ) : (
                <>Verifikasi bahwa Anda adalah manusia</>
              )}
            </span>
          </div>
        </button>

        {/* Right Side: Official Cloudflare Brand Logo & Links */}
        <div className="flex flex-col items-center justify-center text-center shrink-0 pl-2">
          {/* Cloudflare Vector Cloud Icon */}
          <div className="w-9 h-5 sm:w-10 sm:h-5.5 relative mb-0.5">
            <svg
              viewBox="0 0 100 60"
              className="w-full h-full object-contain"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Cloudflare Turnstile"
            >
              {/* Main Cloud Body (Dark Orange) */}
              <path
                d="M68.5 25.8c-1.6-9.8-10.1-17.3-20.4-17.3-8.6 0-16 5.3-19.1 12.9-1.8-.7-3.8-1.1-5.8-1.1-9 0-16.3 7.3-16.3 16.3 0 8.7 6.8 15.8 15.4 16.2h44.3c8.2-.5 14.7-7.2 14.7-15.5 0-7.4-5.3-13.6-12.8-14.7v-1.8z"
                fill="#F38020"
              />
              {/* Secondary Accent Puff (Amber / Gold) */}
              <path
                d="M78.8 30.5c-.7 0-1.3.1-2 .2 3.1 3.1 4.9 7.4 4.9 12.1 0 2.5-.5 4.8-1.5 7h10.9c4.9 0 8.9-4 8.9-8.9 0-4.9-4-8.9-8.9-8.9h-12.3z"
                fill="#FAAD3F"
              />
            </svg>
          </div>

          {/* Text "CLOUDFLARE" */}
          <span className="text-[10px] sm:text-[10.5px] font-black tracking-[0.14em] text-gray-900 leading-none">
            CLOUDFLARE
          </span>

          {/* Subtext: "Privasi • Bantuan" */}
          <div className="flex items-center gap-1 text-[8.5px] sm:text-[9px] text-gray-500 font-medium leading-none mt-1">
            <a
              href="https://www.cloudflare.com/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline hover:text-gray-800"
            >
              Privasi
            </a>
            <span>•</span>
            <a
              href="https://developers.cloudflare.com/turnstile/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline hover:text-gray-800"
            >
              Bantuan
            </a>
          </div>
        </div>
      </div>

      {/* Validation Error Message */}
      {(error || localError) && (
        <div className="flex items-center gap-1.5 text-rose-600 text-xs font-semibold px-1 animate-in fade-in duration-150">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error || localError}</span>
        </div>
      )}
    </div>
  );
});

export default CloudflareTurnstile;
