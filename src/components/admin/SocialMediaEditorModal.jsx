import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Globe,
  Share2
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { WALUBI_INFO } from '../../data/walubiData';

// Circular Social Media Icons matching exactly user uploaded image
export function FacebookRoundIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
    </svg>
  );
}

export function YoutubeRoundIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81zM10 15.5v-7l6 3.5-6 3.5z"/>
    </svg>
  );
}

export function InstagramRoundIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

export default function SocialMediaEditorModal({ isOpen, onClose, onSuccess }) {
  const { siteInfo, updateSocials } = useAdmin();

  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [instagram, setInstagram] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const cur = siteInfo?.socials || WALUBI_INFO.socials;
      setFacebook(cur?.facebook || 'https://facebook.com/walubi');
      setYoutube(cur?.youtube || 'https://youtube.com/@walubiofficial');
      setInstagram(cur?.instagram || 'https://www.instagram.com/dppwalubi_pusat/');
      setSavedSuccess(false);
    }
  }, [isOpen, siteInfo]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSocials({
      facebook: facebook.trim(),
      youtube: youtube.trim(),
      instagram: instagram.trim()
    });
    setSavedSuccess(true);
    if (onSuccess) onSuccess('Link medsos berhasil diperbarui!');
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleResetDefaults = () => {
    if (confirm('Kembalikan link medsos ke akun resmi standar WALUBI?')) {
      setFacebook('https://www.facebook.com/dpp.walubi.1');
      setYoutube('https://www.youtube.com/@dppwalubi');
      setInstagram('https://www.instagram.com/dppwalubi_pusat/');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shadow-2xs">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-gray-900 leading-snug">
                Edit Link Medsos Resmi WALUBI
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Facebook, YouTube, dan Instagram (Tampil di Footer & Sidebar)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          
          {/* Live Preview Bar matching the user's uploaded image */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-gray-50 via-slate-50 to-gray-100 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
            <div>
              <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                Pratinjau Ikon Medsos (Live Preview)
              </span>
              <span className="text-[10px] text-gray-500 font-medium">
                Sesuai ikon bulat putih di bagian footer portal WALUBI
              </span>
            </div>

            {/* Exactly the 3 round buttons from the user screenshot */}
            <div className="flex items-center gap-3 p-1.5 bg-white/80 rounded-2xl border border-gray-200/80 shadow-2xs">
              {/* Facebook Round Icon */}
              <a
                href={facebook || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 hover:border-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title="Buka Facebook"
              >
                <FacebookRoundIcon className="w-4 h-4 fill-current" />
              </a>

              {/* YouTube Round Icon */}
              <a
                href={youtube || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 hover:border-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title="Buka YouTube"
              >
                <YoutubeRoundIcon className="w-4 h-4 fill-current" />
              </a>

              {/* Instagram Round Icon */}
              <a
                href={instagram || '#'}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 hover:border-pink-600 hover:bg-pink-600 hover:text-white flex items-center justify-center text-gray-700 transition-all shadow-xs hover:scale-105"
                title="Buka Instagram"
              >
                <InstagramRoundIcon className="w-4 h-4 fill-current" />
              </a>
            </div>
          </div>

          {/* 1. Facebook Field */}
          <div className="space-y-1.5 p-3.5 rounded-2xl border border-gray-200 bg-white hover:border-blue-300 transition-all">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                  <FacebookRoundIcon className="w-3.5 h-3.5 fill-current" />
                </span>
                <span>Tautan Facebook Page / Profil</span>
              </label>
              {facebook && (
                <a
                  href={facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>Uji Buka</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              required
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="https://facebook.com/walubi atau https://facebook.com/dpp.walubi.1"
              className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium focus:bg-white focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <p className="text-[10px] text-gray-400">
              Contoh: <code className="text-gray-600 font-mono">https://www.facebook.com/dpp.walubi.1</code>
            </p>
          </div>

          {/* 2. YouTube Field */}
          <div className="space-y-1.5 p-3.5 rounded-2xl border border-gray-200 bg-white hover:border-red-300 transition-all">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
                  <YoutubeRoundIcon className="w-3.5 h-3.5 fill-current" />
                </span>
                <span>Tautan YouTube Channel Resmi</span>
              </label>
              {youtube && (
                <a
                  href={youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                >
                  <span>Uji Buka</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              required
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              placeholder="https://youtube.com/@dppwalubi"
              className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium focus:bg-white focus:outline-hidden focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
            <p className="text-[10px] text-gray-400">
              Contoh: <code className="text-gray-600 font-mono">https://www.youtube.com/@dppwalubi</code>
            </p>
          </div>

          {/* 3. Instagram Field */}
          <div className="space-y-1.5 p-3.5 rounded-2xl border border-gray-200 bg-white hover:border-pink-300 transition-all">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-100 via-pink-100 to-purple-100 border border-pink-200 text-pink-600 flex items-center justify-center">
                  <InstagramRoundIcon className="w-3.5 h-3.5 fill-current" />
                </span>
                <span>Tautan Akun Instagram Resmi</span>
              </label>
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-bold text-pink-600 hover:underline flex items-center gap-1"
                >
                  <span>Uji Buka</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              required
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="https://www.instagram.com/dppwalubi_pusat/"
              className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium focus:bg-white focus:outline-hidden focus:border-pink-500 focus:ring-1 focus:ring-pink-500"
            />
            <p className="text-[10px] text-gray-400">
              Contoh: <code className="text-gray-600 font-mono">https://www.instagram.com/dppwalubi_pusat/</code>
            </p>
          </div>

          {/* Reset button & notification */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="text-xs font-bold text-gray-500 hover:text-red-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Gunakan Akun Standar WALUBI</span>
            </button>
            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" />
                <span>Berhasil Tersimpan!</span>
              </span>
            )}
          </div>

          {/* Submit & Cancel */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
            >
              Simpan Perubahan Medsos
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
