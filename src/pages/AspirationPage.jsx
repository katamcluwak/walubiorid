import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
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
  ShieldCheck,
  Home,
  ChevronRight,
  Clock,
  ExternalLink,
  RotateCcw,
  MessageCircle
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { DPD_ACCOUNTS } from '../data/dpdAccounts';
import { MAJELIS_ACCOUNTS } from '../data/majelisAccounts';
import CaptchaBox from '../components/common/CaptchaBox';
import CloudflareTurnstile from '../components/common/CloudflareTurnstile';

export default function AspirationPage({ onNavigate }) {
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
  const [submittedRefCode, setSubmittedRefCode] = useState('');

  const isCloudflareActive = cloudflareSettings?.enabled !== false && cloudflareSettings?.protectAspirasi !== false;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = 'Layanan Aspirasi & Pertanyaan Umat | DPP WALUBI';
  }, []);

  const categories = [
    'Pelayanan Umat & Keagamaan',
    'Bakti Sosial & Bencana',
    'Informasi Vihara & Majelis',
    'Kegiatan Waisak Nasional',
    'Saran & Masukan Organisasi',
    'Lainnya'
  ];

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
      const refCode = `ASP-${Date.now().toString().slice(-6)}`;
      setSubmittedRefCode(refCode);
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Gagal mengirim pesan: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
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
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* 1. Breadcrumb Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2 text-xs text-gray-500 font-medium">
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-gray-900 font-bold">Layanan Aspirasi & Pertanyaan Umat</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        
        {/* 2. Hero Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-rose-700 to-amber-700 text-white p-6 sm:p-10 shadow-xl border border-red-700/40">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-white/20 text-white backdrop-blur-xs flex items-center gap-1.5 border border-white/20">
                <HeartHandshake className="w-3.5 h-3.5 text-amber-300" />
                Saluran Resmi DPP WALUBI
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-amber-950 shadow-xs">
                Terbuka Untuk Umat & Masyarakat
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Layanan Aspirasi & Pertanyaan Umat
            </h1>
            <p className="text-sm sm:text-base text-red-100/95 leading-relaxed">
              Saluran komunikasi resmi umat Buddha Indonesia untuk menyampaikan aspirasi, konsultasi keagamaan, permohonan informasi, dan saran keharmonisan kepada DPP WALUBI Pusat, 34 DPD Provinsi, serta 14 Majelis Anggota.
            </p>
          </div>
        </div>

        {/* 3. Three Pillars Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-sm text-gray-900">Tujuan Terarah & Akurat</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Pesan dapat ditujukan langsung ke DPP WALUBI Pusat, 34 DPD Provinsi, atau 14 Majelis Agama Buddha se-Indonesia.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-sm text-gray-900">Keamanan & Kerahasiaan</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Dilindungi enkripsi data dan verifikasi keamanan Cloudflare Turnstile resmi untuk mencegah spam dan kebocoran.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-sm text-gray-900">Ditindaklanjuti Amanah</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Setiap pesan masuk diverifikasi oleh admin kesekretariatan dan ditindaklanjuti demi pelayanan keumatan.
            </p>
          </div>
        </div>

        {/* 4. Main Form Section */}
        {isSubmitted ? (
          /* Success Screen */
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 shadow-lg text-center max-w-2xl mx-auto space-y-5 animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                Pesan Terkirim Sukses
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                Terima Kasih, Sadhu!
              </h2>
              <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                Aspirasi / pertanyaan Anda telah kami terima dengan nomor referensi{' '}
                <strong className="text-emerald-700 font-mono">{submittedRefCode || 'ASP-TERCATAT'}</strong>{' '}
                dan segera diproses oleh Tim Sekretariat yang berwenang.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1 max-w-md mx-auto text-left">
              <div><strong>Pengirim:</strong> {formData.name}</div>
              <div><strong>Tujuan:</strong> {formData.target}</div>
              <div><strong>Kategori:</strong> {formData.category}</div>
              <div><strong>No. Kontak:</strong> {formData.phone}</div>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`https://wa.me/6281212222689?text=${encodeURIComponent(
                  `Namo Buddhaya, saya telah mengirimkan pesan aspirasi melalui portal resmi WALUBI (No. Ref: ${submittedRefCode || 'ASP'}).\n\nNama: ${formData.name}\nTujuan: ${formData.target}\nKategori: ${formData.category}\n\nIsi Pesan:\n${formData.message}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                title="Teruskan bukti pengiriman aspirasi ke WhatsApp Sekretariat WALUBI"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Teruskan ke WhatsApp Sekretariat</span>
              </a>
              <button
                type="button"
                onClick={handleResetForm}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Kirim Pesan Lainnya</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('home')}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-red-600/20 transition-all cursor-pointer"
              >
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        ) : (
          /* Submission Form */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            
            {/* Form Column (lg:col-span-8) */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-md">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Notice banner inside form */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3 text-xs text-amber-900 leading-relaxed">
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Pesan Terhubung Langsung:</strong> Aspirasi Anda akan diteruskan secara aman ke inbox admin DPP WALUBI atau DPD Provinsi tujuan demi keharmonisan serta pelayanan keumatan yang optimal.
                  </div>
                </div>

                {/* Sender Identity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-red-600" />
                      <span>Nama Lengkap *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Contoh: Upasaka Hendra / Romo Sutanto"
                      className="w-full px-4 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>No. WhatsApp Aktif *</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Contoh: 0812-xxxx-xxxx"
                      className="w-full px-4 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      <span>Email (Opsional)</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="nama@email.com"
                      className="w-full px-4 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Tujuan Pesan *</span>
                    </label>
                    <select
                      value={formData.target}
                      onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors"
                    >
                      <option value="DPP WALUBI Pusat">DPP WALUBI Pusat (Nasional)</option>
                      <optgroup label="DPD Provinsi (34 Daerah)">
                        {DPD_ACCOUNTS.map((dpd) => (
                          <option key={dpd.id} value={`DPD WALUBI ${dpd.province}`}>
                            DPD WALUBI {dpd.province}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="14 Majelis Anggota WALUBI">
                        {MAJELIS_ACCOUNTS.map((maj) => (
                          <option key={maj.id} value={`Majelis: ${maj.name}`}>
                            {maj.name} ({maj.code})
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-red-600" />
                    <span>Kategori Aspirasi / Keperluan *</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categories.map((cat) => {
                      const isSelected = formData.category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setFormData({ ...formData, category: cat })}
                          className={`p-3 rounded-2xl text-left border transition-all text-xs cursor-pointer ${
                            isSelected
                              ? 'bg-red-50 text-red-900 border-red-400 font-bold shadow-xs ring-1 ring-red-400'
                              : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 font-medium'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Message Box */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-red-600" />
                    <span>Isi Pesan / Aspirasi Anda *</span>
                  </label>
                  <textarea
                    required
                    rows="5"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tuliskan pertanyaan, masukan, permohonan rekomendasi, atau kebutuhan pelayanan Anda secara lengkap dan jelas..."
                    className="w-full px-4 py-3 bg-gray-50 hover:bg-white focus:bg-white border border-gray-300 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors leading-relaxed"
                  />
                </div>

                {/* Honeypot field for bot trap (hidden) */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website_hp_walubi"
                    tabIndex="-1"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    autoComplete="off"
                  />
                </div>

                {/* Security Verification: Cloudflare Turnstile or CaptchaBox */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Verifikasi Keamanan (Anti-Spam)
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      {isCloudflareActive ? 'Cloudflare Turnstile' : 'Kode Keamanan'}
                    </span>
                  </div>

                  {isCloudflareActive ? (
                    <CloudflareTurnstile
                      purpose="aspirasi"
                      siteKey={cloudflareSettings?.siteKey}
                      mode={cloudflareSettings?.mode || 'managed'}
                      onVerify={(isValid, payload = null) => {
                        setIsCloudflareVerified(Boolean(isValid));
                        setChallengePayload(isValid ? payload : null);
                        if (isValid) setCaptchaError('');
                      }}
                      error={captchaError}
                    />
                  ) : (
                    <CaptchaBox
                      onValidate={(isValid) => setIsCaptchaValid(isValid)}
                      value={captchaInput}
                      onChange={(e) => {
                        setCaptchaInput(e.target.value);
                        setCaptchaError('');
                      }}
                    />
                  )}

                  {captchaError && (
                    <p className="text-xs font-bold text-red-600 animate-in fade-in pt-1">
                      {captchaError}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-[11px] text-gray-500">
                    Dengan mengirimkan pesan, Anda menyetujui pemrosesan data sesuai ketentuan <strong className="text-blue-900 font-bold">Kebijakan Privasi (UU PDP)</strong> resmi WALUBI.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-2xl font-black text-sm shadow-xl shadow-red-600/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Mengirimkan Pesan...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Kirim Aspirasi Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar Contact Info (lg:col-span-4) */}
            <div className="lg:col-span-4 space-y-5">
              
              {/* Card 1: Kantor Sekretariat Pusat */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">Kantor Sekretariat DPP WALUBI</h3>
                    <p className="text-[10px] text-gray-500">Pusat Pelayanan Administrasi</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-gray-600">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Gedung BERCA Lt. 2</strong><br />
                      Jl. Abdul Muis No. 62, Jakarta Pusat, DKI Jakarta 10160
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>+62 21 - 3518801 / Fax: +62 21 - 3522240</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-medium text-gray-800">dpp@walubi.or.id</span>
                  </div>

                  <div className="flex items-start gap-2.5 pt-1">
                    <Clock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-800">Jam Kerja Pelayanan:</p>
                      <p className="text-gray-500">Senin – Jumat: 08.00 – 14.00 WIB</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Panduan Penyampaian Aspirasi */}
              <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 p-6 space-y-3">
                <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Panduan Aspirasi</span>
                </div>
                <ul className="space-y-2 text-xs text-amber-950/80 leading-relaxed list-disc list-inside">
                  <li>Sampaikan pesan dengan bahasa yang santun dan menjunjung tinggi nilai-nilai Dharma.</li>
                  <li>Untuk permohonan surat rekomendasi kegiatan, sertakan nomor kontak panitia yang bertanggung jawab.</li>
                  <li>Pesan akan diproses pada hari dan jam kerja resmi kesekretariatan.</li>
                </ul>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
