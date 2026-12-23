import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  Building2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Upload
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';

export default function MajelisEditorModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const { addMajelis, updateMajelis } = useAdmin();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [tradition, setTradition] = useState('Theravada');
  const [logo, setLogo] = useState('');
  const [instagram, setInstagram] = useState('');
  const [leader, setLeader] = useState('');
  const [contact, setContact] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  // Captcha validation (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  useEffect(() => {
    if (initialData) {
      setCode(initialData.code || '');
      setName(initialData.name || '');
      setTradition(initialData.tradition || 'Theravada');
      setLogo(initialData.logo || '');
      setInstagram(initialData.instagram || '');
      setLeader(initialData.leader || '');
      setContact(initialData.contact || initialData.phone || '');
      setAddress(initialData.address || '');
      setDescription(initialData.description || '');
    } else {
      setCode('');
      setName('');
      setTradition('Theravada');
      setLogo('/logos/walubi-icon.png');
      setInstagram('@majelis.');
      setLeader('');
      setContact('');
      setAddress('');
      setDescription('');
    }
    setIsCaptchaValid(true);
    setCaptchaError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isCaptchaValid) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum menyimpan.');
      return;
    }

    if (!name.trim()) {
      alert('Nama majelis wajib diisi');
      return;
    }

    const payload = {
      code: code.trim() || name.trim().split(' ').map(w => w[0]).join(''),
      name: name.trim(),
      tradition,
      logo: logo.trim() || '/logos/walubi-icon.png',
      instagram: instagram.trim(),
      leader: leader.trim(),
      contact: contact.trim(),
      phone: contact.trim(),
      address: address.trim(),
      description: description.trim()
    };

    if (initialData?.id) {
      updateMajelis(initialData.id, payload);
      if (onSuccess) onSuccess(`Data Majelis "${payload.code}" berhasil diperbarui!`);
    } else {
      addMajelis(payload);
      if (onSuccess) onSuccess(`Majelis baru "${payload.code}" berhasil ditambahkan!`);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                {initialData?.id ? 'Edit Profil Majelis Anggota' : 'Tambah Majelis Anggota Baru'}
              </h3>
              <p className="text-[11px] text-blue-200">
                Direktori Majelis Agama Buddha Anggota DPP WALUBI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4 text-xs text-gray-700">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Singkatan / Kode Majelis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Contoh: Majubuthi, Mahabudhi"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Tradisi Buddhis
              </label>
              <select
                value={tradition}
                onChange={(e) => setTradition(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs"
              >
                <option value="Theravada">Theravada</option>
                <option value="Mahayana">Mahayana</option>
                <option value="Tantrayana">Tantrayana</option>
                <option value="Kasogatan">Kasogatan</option>
                <option value="Tridharma">Tridharma</option>
                <option value="Maitreya">Maitreya</option>
                <option value="Nichiren Shoshu">Nichiren Shoshu</option>
                <option value="Lembaga Keagamaan">Lembaga Keagamaan</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Nama Lengkap Resmi Majelis <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Majelis Umat Buddha Theravada Indonesia"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Ketua Umum / Pimpinan
              </label>
              <input
                type="text"
                value={leader}
                onChange={(e) => setLeader(e.target.value)}
                placeholder="Nama Pimpinan Majelis"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                Kontak Resmi / WhatsApp
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Contoh: 0812-1222-2689"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Akun Resmi Instagram
            </label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@nama.majelis"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold"
            />
          </div>

          {/* Logo URL & Preview */}
          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              URL Gambar Logo Majelis
            </label>
            <div className="flex gap-2.5 items-center">
              <input
                type="text"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="/logos/01-majubuthi.png atau https://..."
                className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-[11px]"
              />
              {logo && (
                <div className="w-10 h-10 rounded-xl border border-gray-300 p-1 bg-white shrink-0 flex items-center justify-center">
                  <img src={logo} alt="Logo preview" className="w-full h-full object-contain" />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Alamat Kantor Sekretariat
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat kantor sekretariat majelis..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
              Deskripsi Profil & Visi Pelayanan
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Uraikan sejarah, ajaran, dan visi pembinaan umat majelis..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs leading-relaxed"
            />
          </div>

          {/* Keamanan Captcha */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>Verifikasi Keamanan Administrator</span>
            </div>
            <CaptchaBox
              onVerify={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              inputClassName="py-2 text-xs"
            />
            {captchaError && (
              <p className="text-[11px] text-red-600 font-bold">
                {captchaError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!isCaptchaValid}
              className={`px-5 py-2.5 rounded-xl font-black text-xs text-white shadow-md transition-all flex items-center gap-2 ${
                isCaptchaValid
                  ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed opacity-60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Data Majelis</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
