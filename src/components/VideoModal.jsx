import React from 'react';
import { X, Play, Eye, MessageSquare, Heart, Share2 } from 'lucide-react';
import { FEATURED_VIDEO } from '../data/walubiData';

export default function VideoModal({ isOpen, onClose, video = FEATURED_VIDEO }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-gray-950 text-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-800 flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Video Player WALUBI
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="aspect-16/9 w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${video.youtubeId || "Hy-5ZIqyXOA"}?autoplay=1&rel=0`}
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        {/* Video Metadata */}
        <div className="p-6 space-y-4 bg-gray-900">
          <div className="space-y-1.5">
            <h3 className="text-lg sm:text-xl font-black text-white">
              {video.title}
            </h3>
            <p className="text-xs text-gray-400">
              {video.author} • {video.timeAgo} • Durasi {video.duration}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-normal">
            {video.subtitle}
          </p>

          <div className="pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-gray-400" />
                {video.views} penonton
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-gray-400" />
                {video.comments} komentar
              </span>
              <span className="flex items-center gap-1.5 text-red-400">
                <Heart className="w-4 h-4 fill-current" />
                {video.likes} suka
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
