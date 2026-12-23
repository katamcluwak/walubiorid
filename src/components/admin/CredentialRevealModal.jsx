import React, { useState } from 'react';
import { Key, Copy, Check, ShieldCheck, AlertTriangle, X } from 'lucide-react';

/**
 * Modal satu-kali (One-Time Credential Reveal) untuk menampilkan kata sandi baru/awal
 * hasil pembuatan atau reset akun tanpa menyimpannya sebagai plaintext di state atau localStorage.
 */
export default function CredentialRevealModal({ credential, onClose }) {
  const [copiedField, setCopiedField] = useState('');

  if (!credential) return null;

  const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';
  const fullPackage = [
    `*KREDENSIAL LOGIN PORTAL RESMI WALUBI*`,
    `Lembaga / Akun: ${credential.label || credential.username}`,
    `Peran: ${credential.role || '-'}`,
    `Tautan Login: ${portalUrl}`,
    `Username: ${credential.username}`,
    `Kata Sandi: ${credential.password}`,
    ``,
    `_Kata sandi ini ditampilkan satu kali dan dienkripsi dengan scrypt di server. Harap segera simpan dan ganti secara berkala._`
  ].join('\n');

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedField(key);
    setTimeout(() => setCopiedField(''), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100000] overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-8">
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <Key className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm font-black">Kredensial Akses (Tampil 1x)</h3>
              <p className="text-[11px] text-emerald-100">{credential.label || credential.username}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              <strong>Penting:</strong> Kata sandi hanya ditampilkan <strong>satu kali ini saja</strong> dan tidak disimpan dalam bentuk teks biasa di browser atau server (tersimpan sebagai hash <code className="font-mono font-bold">scrypt</code>). Salin sekarang sebelum menutup jendela.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-semibold">Username:</span>
              <div className="flex items-center gap-1.5">
                <code className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-mono font-bold text-gray-900">
                  {credential.username}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(credential.username, 'username')}
                  className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 cursor-pointer"
                  title="Salin Username"
                >
                  {copiedField === 'username' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-semibold">Kata Sandi:</span>
              <div className="flex items-center gap-1.5">
                <code className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono font-black text-emerald-900">
                  {credential.password}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(credential.password, 'password')}
                  className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 cursor-pointer"
                  title="Salin Kata Sandi"
                >
                  {copiedField === 'password' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Sesi lama untuk akun ini otomatis dicabut (rotasi tokenVersion).</span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => handleCopy(fullPackage, 'full')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {copiedField === 'full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedField === 'full' ? 'Paket Kredensial Disalin' : 'Salin Pesan Lengkap'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
