import React, { useState } from 'react';
import {
  HeartHandshake,
  X,
  Send,
  CheckCircle2,
  Building2,
  MapPin,
  MessageSquare,
  User,
  Phone,
  Mail,
  HelpCircle,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DPD_ACCOUNTS } from '../data/dpdAccounts';
import { MAJELIS_ACCOUNTS } from '../data/majelisAccounts';
import CaptchaBox from './common/CaptchaBox';
import CloudflareTurnstile from './common/CloudflareTurnstile';

export default function AspirationModal({ isOpen, onClose }) {
  const { addAspiration, majelisAccounts, cloudflareSettings } = useAdmin();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    target: 'DPP WALUBI Pusat',
    category: 'Pelayanan Umat & Keagamaan',
    message: ''
  });
  const [captchaInput, setCaptchaInput] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [isCloudflareVerified, setIsCloudflareVerified] = useState(false);
  const [challengePayload, setChallengePayload] = useState(null);
  const [captchaError, setCaptchaError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCloudflareActive = cloudflareSettings?.enabled !== false && cloudflareSettings?.protectAspirasi !== false;

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, dan Isi Pesan.');
      return;
    }

    // Bot trap detection via honeypot
    if (honeypot.trim() !== '') {
      console.warn('Bot submission blocked via honeypot.');
      setIsSubmitted(true);
      return;
    }

    // Security Verification check (Cloudflare or CaptchaBox)
    if (isCloudflareActive) {
      if (!isCloudflareVerified) {
        setCaptchaError('Verifikasi bahwa Anda adalah manusia wajib dicentang.');
        return;
      }
    } else {
      if (!captchaInput.trim()) {
        setCaptchaError('Mohon ketikkan kode verifikasi keamanan di atas.');
        return;
      }
      if (!isCaptchaValid) {
        setCaptchaError('Kode verifikasi tidak sesuai. Silakan periksa kembali atau muat ulang kode.');
        return;
      }
    }

    setCaptchaError('');
    setIsSubmitting(true);
    try {
      if (addAspiration) {
        await addAspiration({ ...formData, hp_website: honeypot, challengePayload });
      }
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Gagal mengirim pesan: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setCaptchaInput('');
    setIsCaptchaValid(false);
    setIsCloudflareVerified(false);
    setCaptchaError('');
    setHoneypot('');
    setFormData({
      name: '',
      phone: '',
      email: '',
      target: 'DPP WALUBI Pusat',
      category: 'Pelayanan Umat & Keagamaan',
      message: ''
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shadow-xs">
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">
                Layanan Aspirasi & Pertanyaan Umat
              </h3>
              <p className="text-xs text-white/80 mt-0.5">
                Saluran komunikasi resmi umat Buddha Indonesia ke DPP & DPD WALUBI
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-gray-900">
                  Aspirasi Berhasil Terkirim!
                </h4>
                <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                  Terima kasih <strong>{formData.name}</strong>. Pesan Anda telah diteruskan ke{' '}
                  <span className="text-red-600 font-bold">{formData.target}</span>. Pengurus terkait akan menindaklanjuti melalui WhatsApp/kontak yang Anda cantumkan.
                </p>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Tutup Jendela
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  Pesan Anda akan langsung masuk ke inbox admin DPP WALUBI atau DPD Provinsi tujuan dan ditindaklanjuti secara amanah demi keharmonisan serta pelayanan umat.
                </p>
              </div>

              {/* Grid 2 Kolom: Nama & No WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-red-600" />
                    <span>Nama Lengkap *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Contoh: Upasaka Hendra"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-red-600" />
                    <span>No. WhatsApp Aktif *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Contoh: 0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Grid 2 Kolom: Email & Tujuan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span>Email (Opsional)</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="nama@email.com"
                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-red-600" />
                    <span>Tujuan Pesan *</span>
                  </label>
                  <select
                    value={formData.target}
                    onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors font-semibold"
                  >
                    <option value="DPP WALUBI Pusat">DPP WALUBI Pusat (Nasional)</option>
                    <optgroup label="Pilih DPD Provinsi:">
                      {DPD_ACCOUNTS.map((dpd) => (
                        <option key={dpd.id} value={`DPD WALUBI ${dpd.province}`}>
                          {dpd.province} ({dpd.location})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="14 Majelis Anggota WALUBI:">
                      {(majelisAccounts && majelisAccounts.length > 0 ? majelisAccounts : MAJELIS_ACCOUNTS).map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.code} - {m.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              {/* Kategori */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-red-600" />
                  <span>Kategori Aspirasi / Keperluan *</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    'Pelayanan Umat & Keagamaan',
                    'Bakti Sosial & Bencana',
                    'Informasi Vihara & Majelis',
                    'Kegiatan Waisak Nasional',
                    'Saran & Masukan Organisasi',
                    'Lainnya'
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-bold text-left border transition-all cursor-pointer ${
                        formData.category === cat
                          ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pesan */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-red-600" />
                  <span>Isi Pesan / Aspirasi *</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Tuliskan pertanyaan, masukan, atau kebutuhan pelayanan Anda secara lengkap..."
                  className="w-full p-3 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-red-500 focus:outline-none transition-colors resize-y leading-relaxed"
                />
              </div>

              {/* Invisible Honeypot Anti-Bot Trap */}
              <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                <label htmlFor="hp_website">Leave this blank</label>
                <input
                  type="text"
                  id="hp_website"
                  name="hp_website"
                  tabIndex="-1"
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Keamanan Verifikasi Anti-Spam (Cloudflare / CaptchaBox) */}
              {isCloudflareActive ? (
                <CloudflareTurnstile
                  purpose="aspirasi"
                  onVerify={(isValid, payload = null) => {
                    setIsCloudflareVerified(Boolean(isValid));
                    setChallengePayload(isValid ? payload : null);
                    if (isValid) setCaptchaError('');
                  }}
                  error={captchaError}
                  mode={cloudflareSettings?.mode || 'interactive'}
                />
              ) : (
                <CaptchaBox
                  userInput={captchaInput}
                  onChange={(val) => {
                    setCaptchaInput(val);
                    if (captchaError) setCaptchaError('');
                  }}
                  onValidate={(isValid) => setIsCaptchaValid(isValid)}
                  error={captchaError}
                />
              )}

              {/* Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-xs font-black flex items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Mengirim...' : 'Kirim Aspirasi'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
