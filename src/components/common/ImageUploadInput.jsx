import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, X, Check, Image as ImageIcon, Sparkles, RefreshCw } from 'lucide-react';
import { compressImage, formatFileSize } from '../../utils/imageCompressor';
import { uploadFile } from '../../utils/fileUploadHelper';

export default function ImageUploadInput({
  value,
  onChange,
  label = "Foto Utama / Cover",
  helpText = "Disarankan orientasi lanskap (16:9 atau 4:3), maks. resolusi 1600px",
  placeholder = "https://example.com/foto.jpg"
}) {
  const [mode, setMode] = useState('upload'); // 'upload' | 'url'
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressStats, setCompressStats] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Pilih file gambar valid (JPEG, PNG, WebP)');
      return;
    }

    try {
      setIsProcessing(true);

      // Coba upload berkas ke server fisik (/api/upload) terlebih dahulu
      let finalUrl = null;
      try {
        const uploadRes = await uploadFile(file, 'general');
        if (uploadRes && uploadRes.success && uploadRes.url) {
          finalUrl = uploadRes.url;
        }
      } catch (uploadErr) {
        console.warn('Gagal unggah langsung ke server, beralih ke kompresi base64:', uploadErr);
      }

      if (!finalUrl) {
        const result = await compressImage(file);
        finalUrl = result.dataUrl;
        setCompressStats({
          original: result.originalSize,
          compressed: result.compressedSize,
          savings: Math.round(((result.originalSize - result.compressedSize) / result.originalSize) * 100),
          dimensions: `${result.width}x${result.height}px`
        });
      } else {
        setCompressStats({
          original: file.size,
          compressed: file.size,
          savings: 0,
          dimensions: 'Tersimpan di Server'
        });
      }

      onChange(finalUrl);
    } catch (err) {
      console.error(err);
      alert('Gagal memproses gambar: ' + (err.message || 'Error tidak diketahui'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    onChange('');
    setCompressStats(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      {/* Hidden File Input selalu ada di DOM agar ref selalu valid */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
            e.target.value = '';
          }
        }}
      />

      {/* Header & Mode Switcher */}
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-red-600" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              mode === 'upload' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Upload File</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              mode === 'url' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <LinkIcon className="w-3 h-3" />
            <span>Tautan URL</span>
          </button>
        </div>
      </div>

      {/* Mode URL Editor jika mode === 'url' */}
      {mode === 'url' && (
        <div className="space-y-1.5">
          <div className="relative">
            <input
              type="url"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors"
            />
          </div>
          <p className="text-[10px] text-gray-400">
            Tempelkan alamat tautan gambar langsung (misal: https://.../foto.jpg)
          </p>
        </div>
      )}

      {/* Preview Box jika gambar terpasang */}
      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-900 group shadow-inner">
          <div className="aspect-16/9 max-h-56 w-full flex items-center justify-center overflow-hidden">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop";
              }}
            />
          </div>

          {/* Action Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-90 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-white shadow-xs">
                <Check className="w-3 h-3" />
                <span>Foto Terpasang</span>
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer shadow-md"
                title="Hapus foto ini"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Compression or Dimension Badge */}
            <div className="flex items-center justify-between text-white text-[11px]">
              {compressStats ? (
                <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {compressStats.dimensions}
                  </span>
                </div>
              ) : (
                <div className="text-[11px] text-gray-300 truncate max-w-[200px] bg-black/60 px-2 py-0.5 rounded">
                  {value.startsWith('data:') ? 'Foto dari perangkat' : value}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className="px-2.5 py-1 bg-white/20 hover:bg-white/30 backdrop-blur-xs rounded-lg text-[11px] font-bold text-white transition-colors cursor-pointer"
              >
                Ganti Foto
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State Upload Dropzone jika mode === 'upload' dan belum ada gambar */
        mode === 'upload' && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-red-500 bg-red-50/50 scale-[0.99]'
                : 'border-gray-200 hover:border-red-400 hover:bg-gray-50/80 bg-white'
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-xs">
                {isProcessing ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">
                  {isProcessing ? 'Mengompres dan memproses gambar...' : 'Klik untuk unggah atau seret file ke sini'}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Mendukung JPG, PNG, WebP dari Kamera HP atau Komputer
                </p>
              </div>
            </div>
          </div>
        )
      )}

      {helpText && !value && (
        <p className="text-[10px] text-gray-400 leading-tight">
          {helpText}
        </p>
      )}
    </div>
  );
}
