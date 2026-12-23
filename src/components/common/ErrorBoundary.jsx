import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { isChunkLoadError } from '../../utils/lazyWithRetry';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = async () => {
    // Rejected React.lazy() promises stay cached in memory unless the page reloads.
    if (isChunkLoadError(this.state.error)) {
      try {
        if ('caches' in window) {
          const keys = await window.caches.keys();
          await Promise.all(keys.map((key) => window.caches.delete(key)));
        }
      } catch {
        // Ignore cache cleanup errors and still reload
      }
      window.location.reload();
      return;
    }

    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const isChunkFailure = isChunkLoadError(this.state.error);
      return (
        <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6 text-white text-center">
          <div className="max-w-md w-full bg-gray-900 border border-red-500/30 rounded-3xl p-8 shadow-2xl space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">
              {this.props.title || (isChunkFailure ? 'Pembaruan Halaman Diperlukan' : 'Terjadi Kendala Memuat Halaman')}
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              {this.props.description || (
                isChunkFailure
                  ? 'Modul aplikasi gagal diunduh (koneksi terputus sementara atau sistem baru diperbarui). Silakan muat ulang halaman untuk mengambil versi terbaru.'
                  : 'Sistem mendeteksi kendala pada komponen antarmuka. Anda dapat memuat ulang komponen atau kembali ke halaman utama.'
              )}
            </p>
            {this.state.error?.message && (
              <div className="p-3 rounded-xl bg-black/50 border border-gray-800 text-left font-mono text-[11px] text-red-300 max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={this.handleReset}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Coba Muat Ulang</span>
              </button>
              <button
                onClick={() => {
                  window.location.href = '/';
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Ke Beranda</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
