import React, { useState, useEffect, useRef } from 'react';
import { RotateCw, ShieldCheck, HelpCircle, Check, AlertCircle } from 'lucide-react';

// Character pool excluding ambiguous characters (0, O, 1, I, l)
const CHAR_POOL = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export default function CaptchaBox({
  userInput,
  onChange = () => {},
  onValidate = () => {},
  onVerify,
  error = '',
  className = '',
  inputClassName = '',
  helperText = ''
}) {
  const isControlled = userInput !== undefined && userInput !== null;
  const [internalInput, setInternalInput] = useState('');
  const currentInput = isControlled ? userInput : internalInput;

  const [captchaMode, setCaptchaMode] = useState('math'); // Default to math for easier human entry
  const [captchaCode, setCaptchaCode] = useState('');
  const [mathProblem, setMathProblem] = useState({ q: '', a: 0 });
  const [isRotating, setIsRotating] = useState(false);
  const canvasRef = useRef(null);

  const handleInputChange = (val) => {
    if (!isControlled) {
      setInternalInput(val);
    }
    onChange(val);
  };

  const notifyValidity = (isValid) => {
    onValidate(isValid);
    if (typeof onVerify === 'function') {
      onVerify(isValid);
    }
  };

  // Generate random alphanumeric code
  const generateCode = () => {
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += CHAR_POOL.charAt(Math.floor(Math.random() * CHAR_POOL.length));
    }
    return result;
  };

  // Generate simple math question (e.g. 8 + 6 = 14 or 15 - 7 = 8)
  const generateMath = () => {
    const isAddition = Math.random() > 0.4;
    if (isAddition) {
      const a = Math.floor(Math.random() * 15) + 3;
      const b = Math.floor(Math.random() * 12) + 2;
      return { q: `${a} + ${b} = ?`, a: a + b };
    } else {
      const a = Math.floor(Math.random() * 15) + 10;
      const b = Math.floor(Math.random() * 9) + 1;
      return { q: `${a} - ${b} = ?`, a: a - b };
    }
  };

  // Draw captcha onto canvas
  const drawCaptcha = (code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#f1f5f9');
    bgGrad.addColorStop(0.5, '#e2e8f0');
    bgGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Draw random interference background lines
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(${Math.floor(Math.random() * 150 + 50)}, ${Math.floor(
        Math.random() * 150 + 50
      )}, ${Math.floor(Math.random() * 150 + 50)}, 0.35)`;
      ctx.lineWidth = Math.random() * 1.5 + 0.8;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height
      );
      ctx.stroke();
    }

    // Draw random noise dots
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(${Math.floor(Math.random() * 180)}, ${Math.floor(
        Math.random() * 180
      )}, ${Math.floor(Math.random() * 180)}, 0.4)`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw characters with distinct fonts, rotations, and colors
    const colors = ['#b91c1c', '#1d4ed8', '#047857', '#b45309', '#6d28d9', '#0f766e'];
    const charWidth = (width - 24) / code.length;

    ctx.textBaseline = 'middle';
    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      ctx.save();
      const x = 14 + i * charWidth + (Math.random() * 4 - 2);
      const y = height / 2 + (Math.random() * 4 - 2);
      ctx.translate(x, y);

      // Random tilt (-18 deg to +18 deg)
      const angle = (Math.random() * 36 - 18) * (Math.PI / 180);
      ctx.rotate(angle);

      ctx.font = `bold ${Math.floor(Math.random() * 4 + 19)}px "Plus Jakarta Sans", Arial, sans-serif`;
      ctx.fillStyle = colors[i % colors.length];
      ctx.shadowColor = 'rgba(0,0,0,0.15)';
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.shadowBlur = 1;

      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  };

  // Refresh / Regenerate captcha
  const refreshCaptcha = () => {
    setIsRotating(true);
    setTimeout(() => setIsRotating(false), 500);

    if (captchaMode === 'code') {
      const newCode = generateCode();
      setCaptchaCode(newCode);
      drawCaptcha(newCode);
    } else {
      const newMath = generateMath();
      setMathProblem(newMath);
    }
    handleInputChange(''); // reset user input
  };

  // Switch between mode (Code vs Math)
  const toggleMode = () => {
    const nextMode = captchaMode === 'code' ? 'math' : 'code';
    setCaptchaMode(nextMode);
    handleInputChange('');
    if (nextMode === 'code') {
      const newCode = generateCode();
      setCaptchaCode(newCode);
      setTimeout(() => drawCaptcha(newCode), 50);
    } else {
      setMathProblem(generateMath());
    }
  };

  // Quick auto-verify helper (e.g. for administrators)
  const handleQuickVerify = () => {
    const val = captchaMode === 'code' ? captchaCode : `${mathProblem.a}`;
    handleInputChange(val);
  };

  // Initial generation
  useEffect(() => {
    const newMath = generateMath();
    setMathProblem(newMath);
    const code = generateCode();
    setCaptchaCode(code);
    if (captchaMode === 'code') {
      drawCaptcha(code);
    }
  }, []);

  // Validate on input change
  useEffect(() => {
    const trimmed = (currentInput || '').toString().trim();
    if (!trimmed) {
      notifyValidity(false);
      return;
    }

    if (captchaMode === 'code') {
      const isCorrect = trimmed.toUpperCase() === captchaCode.toUpperCase();
      notifyValidity(isCorrect);
    } else {
      const isCorrect = parseInt(trimmed, 10) === mathProblem.a;
      notifyValidity(isCorrect);
    }
  }, [currentInput, captchaCode, mathProblem, captchaMode]);

  // Check if current input matches
  const isMatch = (() => {
    const trimmed = (currentInput || '').toString().trim();
    if (!trimmed) return false;
    if (captchaMode === 'code') {
      return trimmed.toUpperCase() === captchaCode.toUpperCase();
    }
    return parseInt(trimmed, 10) === mathProblem.a;
  })();

  return (
    <div className={`p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-2.5 ${className}`}>
      {/* Header Label */}
      <div className="flex items-center justify-between text-xs">
        <label className="font-bold text-gray-800 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
          <span>Verifikasi Keamanan (Anti-Spam) *</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleQuickVerify}
            className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 transition-colors cursor-pointer"
            title="Isi jawaban verifikasi secara cepat"
          >
            Verifikasi Cepat
          </button>
          <button
            type="button"
            onClick={toggleMode}
            className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold cursor-pointer underline flex items-center gap-0.5"
            title="Ganti mode teks atau perhitungan matematika"
          >
            <span>{captchaMode === 'code' ? 'Ganti ke Hitungan Matematika' : 'Ganti ke Kode Karakter'}</span>
          </button>
        </div>
      </div>

      {/* Captcha Visual Challenge Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* The Visual Box */}
        <div className="relative flex items-center gap-2">
          {captchaMode === 'code' ? (
            <div className="rounded-xl overflow-hidden border border-gray-300 shadow-inner bg-slate-100 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={140}
                height={40}
                className="block select-none"
                title="Kode Keamanan Captcha"
              />
            </div>
          ) : (
            <div className="w-[140px] h-[40px] rounded-xl border border-gray-300 shadow-inner bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-center font-black text-base text-indigo-900 tracking-wider select-none">
              {mathProblem.q}
            </div>
          )}

          {/* Refresh / Acak Ulang Button */}
          <button
            type="button"
            onClick={refreshCaptcha}
            className="p-2 rounded-xl bg-white hover:bg-gray-100 text-gray-600 hover:text-gray-900 border border-gray-200 transition-colors cursor-pointer shadow-2xs group"
            title="Muat Ulang Kode Verifikasi Baru"
          >
            <RotateCw
              className={`w-4 h-4 text-gray-500 group-hover:text-red-600 transition-transform ${
                isRotating ? 'animate-spin' : ''
              }`}
            />
          </button>
        </div>

        {/* Input Box */}
        <div className="relative flex-1">
          <input
            type="text"
            required
            autoComplete="off"
            maxLength={6}
            value={currentInput}
            onChange={(e) => {
              const val = captchaMode === 'code' ? e.target.value.toUpperCase() : e.target.value;
              handleInputChange(val);
            }}
            placeholder={captchaMode === 'code' ? 'Ketik 5 kode di kiri...' : 'Ketik jawaban angka...'}
            className={`w-full pl-3.5 pr-8 py-2 text-xs font-bold rounded-xl border bg-white focus:outline-none transition-all tracking-wider ${inputClassName} ${
              isMatch
                ? 'border-emerald-500 ring-2 ring-emerald-100 text-emerald-800'
                : error
                ? 'border-red-500 ring-2 ring-red-100 text-red-900'
                : 'border-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-gray-800'
            }`}
          />

          {/* Visual validation indicator inside input */}
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            {isMatch ? (
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            ) : error ? (
              <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                <AlertCircle className="w-3 h-3" />
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Helper text or Error message */}
      {error ? (
        <div className="text-[11px] text-red-600 font-bold flex items-center gap-1 animate-in fade-in">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <p className="text-[10px] text-gray-500 flex items-center gap-1">
          <span>{helperText || "* Masukkan kode verifikasi atau hitungan matematika di atas untuk konfirmasi keamanan."}</span>
        </p>
      )}
    </div>
  );
}
