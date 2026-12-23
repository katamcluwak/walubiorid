import React, { useState, useEffect } from 'react';
import { X, Camera, Upload, User, Loader2, Trash2 } from 'lucide-react';
import { uploadFile } from '../../utils/fileUploadHelper';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import GoogleDriveIcon from '../common/GoogleDriveIcon';

export default function DpdEditorModal({
  isOpen,
  onClose,
  editingDpd,
  handleDpdSubmit
}) {
  const [leaderPhoto, setLeaderPhoto] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLeaderPhoto(editingDpd?.data?.leaderPhoto || editingDpd?.data?.photo || '');
      setUploadError('');
    }
  }, [isOpen, editingDpd]);

  if (!isOpen) return null;

  const handleFileUpload = async (file) => {
    if (!file) return;
    try {
      setIsUploadingPhoto(true);
      setUploadError('');
      const res = await uploadFile(file, 'leaders');
      if (res && res.url) {
        setLeaderPhoto(res.url);
      } else {
        throw new Error('Gagal mendapatkan tautan gambar');
      }
    } catch (err) {
      setUploadError(err.message || 'Gagal mengunggah foto ketua');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <h3 className="text-lg font-black text-gray-900">
            {editingDpd?.index !== undefined ? 'Edit DPD Provinsi' : 'Tambah DPD Baru'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleDpdSubmit} className="overflow-y-auto p-6 space-y-4">
          <input type="hidden" name="leaderPhoto" value={leaderPhoto} />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Provinsi
              </label>
              <input
                name="province"
                type="text"
                required
                defaultValue={editingDpd?.data?.province || ''}
                placeholder="Contoh: Jawa Barat"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Kota Kedudukan
              </label>
              <input
                name="location"
                type="text"
                required
                defaultValue={editingDpd?.data?.location || ''}
                placeholder="Contoh: Bandung"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Nama Ketua
              </label>
              <input
                name="leader"
                type="text"
                required
                defaultValue={editingDpd?.data?.leader || ''}
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Akun Instagram Resmi
              </label>
              <input
                name="instagram"
                type="text"
                defaultValue={editingDpd?.data?.instagram || '@walubi.'}
                placeholder="@walubi.provinsi"
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium"
              />
            </div>
          </div>

          {/* Pengaturan Foto Ketua Umum DPD */}
          <div className="bg-gray-50/90 p-3.5 rounded-2xl border border-gray-200 space-y-2.5">
            <div className="flex items-center justify-between border-b border-gray-200/70 pb-2">
              <div className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-red-600" />
                <span className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                  Foto Ketua Umum DPD (Sudut Curve)
                </span>
              </div>
              {leaderPhoto ? (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Foto Terpasang
                </span>
              ) : (
                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  Belum Ada Foto
                </span>
              )}
            </div>

            <div className="flex items-center gap-3.5">
              {/* Pratinjau Curve */}
              <div className="w-16 h-20 rounded-2xl border-2 border-red-200 bg-white shadow-xs overflow-hidden flex items-center justify-center shrink-0 relative group">
                {leaderPhoto ? (
                  <img
                    src={leaderPhoto}
                    alt="Pratinjau Foto Ketua"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center bg-gradient-to-br from-amber-50 to-orange-100">
                    <User className="w-6 h-6 text-gray-400" />
                    <span className="text-[8px] font-bold text-gray-400 mt-1">No Foto</span>
                  </div>
                )}
                {isUploadingPhoto && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-2xs flex flex-col items-center justify-center text-white">
                    <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
                  </div>
                )}
              </div>

              {/* Upload & Link Controls */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] shadow-xs cursor-pointer transition-colors active:scale-95">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingPhoto ? 'Mengunggah...' : '+ Unggah Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingPhoto}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>

                  {leaderPhoto && (
                    <button
                      type="button"
                      onClick={() => setLeaderPhoto('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-700 text-[11px] font-semibold transition-colors cursor-pointer border border-gray-200"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">
                      Tautan Foto (Google Drive / Online URL)
                    </span>
                    <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                      <GoogleDriveIcon className="w-3 h-3" />
                      <span>Google Drive</span>
                    </span>
                  </div>
                  <input
                    type="text"
                    value={leaderPhoto}
                    onChange={(e) => {
                      const formatted = formatGoogleDriveDirectImageUrl(e.target.value);
                      setLeaderPhoto(formatted);
                    }}
                    placeholder="Contoh: https://drive.google.com/file/d/... atau /uploads/..."
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:border-red-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {uploadError && (
              <p className="text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-lg border border-red-100">
                {uploadError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Alamat Sekretariat DPD
            </label>
            <textarea
              name="address"
              rows={2}
              defaultValue={editingDpd?.data?.address || ''}
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Status
            </label>
            <input
              name="status"
              type="text"
              defaultValue={editingDpd?.data?.status || 'Aktif'}
              className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-bold"
            />
          </div>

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
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Simpan Data DPD
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
