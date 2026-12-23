import React, { useState } from 'react';
import { Share2, Check, Copy, MessageCircle, Send } from 'lucide-react';

function FacebookIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function TwitterXIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

export default function ShareBar({
  title = '',
  excerpt = '',
  url = '',
  compact = false
}) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || window.location.href;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }
  };

  // WhatsApp formatted share text
  const cleanExcerpt = (excerpt || '').replace(/<[^>]*>/g, '').trim().slice(0, 160);
  const waText = encodeURIComponent(
    `*${title}*\n\n${cleanExcerpt ? cleanExcerpt + '...\n\n' : ''}Baca selengkapnya di Portal Resmi WALUBI:\n${shareUrl}`
  );
  const waUrl = `https://api.whatsapp.com/send?text=${waText}`;

  // Facebook & Twitter & Telegram
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`;
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`;

  // Native Mobile Share
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: cleanExcerpt,
          url: shareUrl
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors"
          title="Bagikan ke WhatsApp"
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </a>
        <button
          onClick={handleCopyLink}
          className="p-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors cursor-pointer"
          title="Salin Tautan"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/80 border border-gray-200/80 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
          <Share2 className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-black text-gray-900 block leading-tight">
            Bagikan Warta Ini
          </span>
          <span className="text-[11px] text-gray-500">
            Sebarkan kabar kebajikan untuk umat Buddha Indonesia
          </span>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-2">
        {/* WhatsApp 1-Click */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition-all shadow-xs hover:shadow hover:scale-102"
        >
          <MessageCircle className="w-3.5 h-3.5 fill-current" />
          <span>WhatsApp</span>
        </a>

        {/* Facebook */}
        <a
          href={fbUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#1877F2] hover:bg-[#0c63d4] text-white text-xs font-semibold transition-all shadow-xs"
          title="Bagikan ke Facebook"
        >
          <FacebookIcon className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">Facebook</span>
        </a>

        {/* Twitter / X */}
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black hover:bg-gray-800 text-white text-xs font-semibold transition-all shadow-xs"
          title="Bagikan ke Twitter / X"
        >
          <TwitterXIcon className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">X</span>
        </a>

        {/* Telegram */}
        <a
          href={tgUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#229ED9] hover:bg-[#1a85b8] text-white text-xs font-semibold transition-all shadow-xs"
          title="Bagikan ke Telegram"
        >
          <Send className="w-3.5 h-3.5 fill-current" />
          <span className="hidden sm:inline">Telegram</span>
        </a>

        {/* Salin Tautan Button */}
        <button
          onClick={handleCopyLink}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            copied
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
              : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-300 shadow-2xs'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tersalin!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Tautan</span>
            </>
          )}
        </button>

        {/* Mobile Native Sheet if available */}
        {typeof navigator !== 'undefined' && navigator.share && (
          <button
            onClick={handleNativeShare}
            className="p-1.5 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors sm:hidden cursor-pointer"
            title="Lainnya"
          >
            <Share2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
