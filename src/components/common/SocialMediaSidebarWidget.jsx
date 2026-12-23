import React, { useState } from 'react';
import {
  ExternalLink,
  Sparkles,
  Radio,
  Check,
  Copy
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

function GlobeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  );
}

function YoutubeIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81zM10 15.5v-7l6 3.5-6 3.5z"/>
    </svg>
  );
}

function TwitterXIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4 fill-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

export default function SocialMediaSidebarWidget() {
  const { siteInfo } = useAdmin();
  const [copiedId, setCopiedId] = useState(null);

  const socials = siteInfo?.socials || {};
  const fbUrl = socials.facebook || 'https://www.facebook.com/dpp.walubi.1';
  const ytUrl = socials.youtube || 'https://www.youtube.com/@dppwalubi';
  const igUrl = socials.instagram || 'https://www.instagram.com/dppwalubi_pusat/';

  const channels = [
    {
      id: 'web',
      name: 'Website Resmi',
      handle: 'walubi.or.id',
      url: 'https://walubi.or.id',
      icon: GlobeIcon,
      badge: 'Portal Web',
      cardHover: 'hover:border-sky-300 hover:bg-sky-50/50',
      iconStyle: 'bg-sky-100 text-sky-600 border-sky-200',
      badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
      dotColor: 'bg-sky-500'
    },
    {
      id: 'instagram',
      name: 'Instagram Resmi',
      handle: igUrl.includes('instagram.com/') ? `@${igUrl.split('instagram.com/')[1].replace(/\/$/, '')}` : '@dppwalubi_pusat',
      url: igUrl,
      icon: InstagramIcon,
      badge: 'Dokumentasi',
      cardHover: 'hover:border-rose-300 hover:bg-rose-50/50',
      iconStyle: 'bg-gradient-to-tr from-amber-100 via-rose-100 to-purple-100 text-rose-600 border-rose-200',
      badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
      dotColor: 'bg-rose-500'
    },
    {
      id: 'youtube',
      name: 'YouTube Channel',
      handle: ytUrl.includes('@') ? `@${ytUrl.split('@')[1].replace(/\/$/, '')}` : 'DPP Walubi',
      url: ytUrl,
      icon: YoutubeIcon,
      badge: 'Siaran Live',
      cardHover: 'hover:border-red-300 hover:bg-red-50/50',
      iconStyle: 'bg-red-100 text-red-600 border-red-200',
      badgeStyle: 'bg-red-50 text-red-700 border-red-200',
      dotColor: 'bg-red-500'
    },
    {
      id: 'twitter',
      name: 'X (Twitter) Resmi',
      handle: 'walubipusat',
      url: 'https://x.com/walubipusat',
      icon: TwitterXIcon,
      badge: 'Kilas Warta',
      cardHover: 'hover:border-slate-400 hover:bg-slate-100/60',
      iconStyle: 'bg-slate-100 text-slate-800 border-slate-300',
      badgeStyle: 'bg-slate-100 text-slate-700 border-slate-200',
      dotColor: 'bg-slate-700'
    },
    {
      id: 'facebook',
      name: 'Facebook Page',
      handle: fbUrl.includes('facebook.com/') ? fbUrl.split('facebook.com/')[1].replace(/\/$/, '') : 'dpp.walubi.1',
      url: fbUrl,
      icon: FacebookIcon,
      badge: 'Komunitas',
      cardHover: 'hover:border-blue-300 hover:bg-blue-50/50',
      iconStyle: 'bg-blue-100 text-blue-600 border-blue-200',
      badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
      dotColor: 'bg-blue-600'
    }
  ];

  const handleCopyHandle = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(item.handle).catch(() => {});
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = item.handle;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    } catch (_) {}
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-white via-slate-50/90 to-amber-50/30 border border-slate-200/90 p-5 sm:p-6 shadow-xl shadow-slate-200/50 relative overflow-hidden text-slate-800 group/card transition-all duration-300">
      {/* Decorative subtle ambient soft glow */}
      <div className="absolute -top-12 -right-12 w-44 h-44 bg-gradient-to-br from-amber-200/35 to-red-200/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-gradient-to-tr from-sky-200/35 to-blue-200/25 rounded-full blur-3xl pointer-events-none" />

      {/* Header Widget */}
      <div className="relative z-10 pb-3 mb-3.5 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-white shadow-md shadow-red-600/20">
            <Radio className="w-4 h-4 animate-pulse text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Saluran Resmi DPP WALUBI
              </span>
            </div>
            <h3 className="font-black text-sm sm:text-base text-slate-900 leading-tight">
              Media Sosial & Portal
            </h3>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold shadow-2xs">
          5 Saluran
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed mb-4 relative z-10">
        Ikuti siaran warta, video siaran langsung, dan dokumentasi resmi DPP WALUBI melalui tautan di bawah ini:
      </p>

      {/* 5 Modern Stylish Social Media Channel Cards */}
      <div className="space-y-2.5 relative z-10">
        {channels.map((item) => {
          const Icon = item.icon;
          const isCopied = copiedId === item.id;

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group/btn relative w-full p-2.5 sm:p-3 rounded-2xl bg-white ${item.cardHover} border border-slate-200/90 flex items-center justify-between transition-all duration-300 hover:scale-[1.015] hover:-translate-y-0.5 active:scale-95 shadow-2xs hover:shadow-md cursor-pointer overflow-hidden`}
              title={`Buka ${item.name} (${item.handle})`}
            >
              <div className="flex items-center gap-3 min-w-0 pr-2">
                {/* Brand Icon with Clean Border & Glow */}
                <div
                  className={`w-9 h-9 rounded-xl ${item.iconStyle} border flex items-center justify-center shrink-0 shadow-2xs group-hover/btn:scale-110 group-hover/btn:rotate-6 transition-all duration-300`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Handle & Name */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900 group-hover/btn:text-red-700 transition-colors truncate">
                      {item.handle}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${item.dotColor} shrink-0 opacity-80`}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium block truncate">
                    {item.name}
                  </span>
                </div>
              </div>

              {/* Action pill: Badge, Copy or External Link */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${item.badgeStyle} border hidden sm:inline transition-colors`}>
                  {item.badge}
                </span>

                <button
                  type="button"
                  onClick={(e) => handleCopyHandle(e, item)}
                  className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 p-2 sm:p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 border border-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
                  title={`Salin handle ${item.handle}`}
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                <div className="w-7 h-7 rounded-xl bg-slate-100 group-hover/btn:bg-red-600 text-slate-600 group-hover/btn:text-white border border-slate-200/60 group-hover/btn:border-red-600 flex items-center justify-center transition-all duration-300 shadow-2xs">
                  <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Bottom Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500 relative z-10">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Portal & Media Resmi DPP WALUBI</span>
        </span>
        <span className="font-mono text-red-600 font-extrabold hover:underline">walubi.or.id</span>
      </div>
    </div>
  );
}
