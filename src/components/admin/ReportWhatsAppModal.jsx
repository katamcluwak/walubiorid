import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageCircle,
  Phone,
  User,
  Send,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Calendar,
  Sparkles,
  ShieldCheck,
  Layers,
  TrendingUp,
  Eye,
  RefreshCw
} from 'lucide-react';
import { fetchCuratorWaConfigApi } from '../../services/api';
import { cleanWaNumber } from '../../utils/whatsappHelper';

const EMPTY_LIST = [];

const DEFAULT_REPORT_RECIPIENTS = [
  {
    id: 'rep-rusidi',
    name: 'Rusidi',
    phone: '+620818787372',
    cleanPhone: '62818787372',
    role: 'Dewan Redaksi',
    selected: true
  },
  {
    id: 'rep-yoga',
    name: 'Yoga',
    phone: '+6285719447776',
    cleanPhone: '6285719447776',
    role: 'Kurator Warta',
    selected: true
  },
  {
    id: 'rep-dwipo',
    name: 'Dwipo',
    phone: '+6285331383980',
    cleanPhone: '6285331383980',
    role: 'Redaksi Konten',
    selected: true
  }
];

export default function ReportWhatsAppModal({
  isOpen,
  onClose,
  periodLabel = 'Bulan Ini',
  reportType = 'monthly',
  totalArticles = 0,
  totalViews = 0,
  totalAgendas = 0,
  totalDpd = 0,
  categoryStats = EMPTY_LIST,
  articles = EMPTY_LIST,
  currentUser = null,
  showToast
}) {
  const [recipients, setRecipients] = useState(DEFAULT_REPORT_RECIPIENTS);
  const [selectedRecipientId, setSelectedRecipientId] = useState('all'); // 'all' | recipientId
  const [customNotes, setCustomNotes] = useState('Berikut kami sampaikan ringkasan resmi kinerja publikasi dan statistik portal DPP WALUBI.');
  const [copiedText, setCopiedText] = useState(false);
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [newCustomName, setNewCustomName] = useState('');
  const [newCustomPhone, setNewCustomPhone] = useState('');
  const [newCustomRole, setNewCustomRole] = useState('Pimpinan / Redaksi');

  // Load configured curators from backend if available
  useEffect(() => {
    let isMounted = true;
    async function loadConfig() {
      try {
        const res = await fetchCuratorWaConfigApi();
        if (!isMounted) return;
        if (res && res.success && Array.isArray(res.data?.recipients) && res.data.recipients.length > 0) {
          const list = res.data.recipients.map(r => ({
            id: r.id || `curator-${r.name}`,
            name: r.name,
            phone: r.phone,
            cleanPhone: cleanWaNumber(r.phone),
            role: r.role || 'Redaksi',
            selected: r.active !== false
          }));
          setRecipients(list);
        }
      } catch (e) {
        // Fallback to default recipients
      }
    }
    if (isOpen) {
      loadConfig();
    }
    return () => { isMounted = false; };
  }, [isOpen]);

  // Sort top 3 articles by views
  const topArticles = useMemo(() => {
    return [...articles]
      .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
      .slice(0, 3);
  }, [articles]);

  if (!isOpen) return null;

  const authorName = currentUser?.name || 'Super Administrator DPP WALUBI';
  const authorRole = currentUser?.role || 'Super Administrator';

  // Generate WhatsApp Message text for specific recipient or general
  const generateMessage = (curatorName = '') => {
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    let topCatsText = '';
    if (categoryStats && categoryStats.length > 0) {
      topCatsText = categoryStats
        .slice(0, 5)
        .map(c => `  • ${c.category}: *${c.count} artikel* (${c.percent}%)`)
        .join('\n');
    }

    let topArtsText = '';
    if (topArticles.length > 0) {
      topArtsText = topArticles
        .map((a, i) => `  ${i + 1}. *${a.title}* (${(Number(a.views) || 120).toLocaleString('id-ID')} pembaca)`)
        .join('\n');
    }

    let text = `📊 *LAPORAN RESMI KINERJA & KONTEN WEBSITE WALUBI*\n`;
    text += `🏛️ *Dewan Pengurus Pusat WALUBI*\n`;
    text += `📅 *Periode Pelaporan:* ${periodLabel}\n`;
    text += `🕒 *Waktu Otorisasi:* ${dateFormatted}\n`;
    if (curatorName) {
      text += `👤 *Yth. Bpk/Ibu:* ${curatorName}\n`;
    }
    text += `\n`;

    if (customNotes && customNotes.trim()) {
      text += `💬 *Catatan Pengantar:*\n${customNotes.trim()}\n\n`;
    }

    text += `📈 *I. RINGKASAN EKSEKUTIF*\n`;
    text += `• Total Berita Diterbitkan: *${totalArticles} Artikel*\n`;
    text += `• Akumulasi Pembaca: *${totalViews.toLocaleString('id-ID')} Views*\n`;
    text += `• Agenda Kegiatan: *${totalAgendas} Acara Terjadwal*\n`;
    text += `• Jaringan DPD Aktif: *${totalDpd} Provinsi se-Indonesia*\n\n`;

    if (topCatsText) {
      text += `📂 *II. DISTRIBUSI KATEGORI WARTA*\n${topCatsText}\n\n`;
    }

    if (topArtsText) {
      text += `⭐ *III. WARTA TERPOPULER*\n${topArtsText}\n\n`;
    }

    text += `🔗 *Detail & Ekspor Lengkap:* https://walubi.or.id/admin?tab=reports\n\n`;
    text += `_Dokumen Resmi Terverifikasi - Sistem Administrasi Portal DPP WALUBI_\n`;
    text += `✍️ *Otorisator:* ${authorName} (${authorRole})`;

    return text;
  };

  const previewMessage = generateMessage(
    selectedRecipientId !== 'all'
      ? recipients.find(r => r.id === selectedRecipientId)?.name || ''
      : ''
  );

  // Copy text to clipboard
  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
      showToast?.('Teks ringkasan laporan berhasil disalin ke clipboard!');
    } catch (e) {
      showToast?.('Gagal menyalin teks.', 'error');
    }
  };

  // Dispatch via WhatsApp Web / App to single recipient
  const handleSendSingle = (recipient) => {
    if (!recipient || !recipient.phone) return;
    const clean = recipient.cleanPhone || cleanWaNumber(recipient.phone);
    const msg = generateMessage(recipient.name);
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast?.(`Membuka WhatsApp untuk ${recipient.name} (+${clean})...`);
  };

  // Dispatch to all selected recipients
  const handleSendAll = () => {
    const targets = recipients.filter(r => r.selected && r.phone);
    if (targets.length === 0) {
      showToast?.('Pilih setidaknya satu nomor penerima.', 'error');
      return;
    }
    targets.forEach((r, idx) => {
      setTimeout(() => {
        handleSendSingle(r);
      }, idx * 400);
    });
    showToast?.(`Membuka WhatsApp untuk ${targets.length} penerima...`);
  };

  // Add custom on-the-fly recipient
  const handleAddCustomRecipient = (e) => {
    e.preventDefault();
    if (!newCustomName.trim() || !newCustomPhone.trim()) {
      showToast?.('Harap masukkan nama dan nomor WhatsApp.', 'error');
      return;
    }
    const clean = cleanWaNumber(newCustomPhone);
    if (!clean || clean.length < 9) {
      showToast?.('Nomor WhatsApp tidak valid.', 'error');
      return;
    }
    const newRec = {
      id: `custom-${Date.now()}`,
      name: newCustomName.trim(),
      phone: newCustomPhone.trim(),
      cleanPhone: clean,
      role: newCustomRole.trim() || 'Pimpinan / Penerima Laporan',
      selected: true
    };
    setRecipients(prev => [...prev, newRec]);
    setNewCustomName('');
    setNewCustomPhone('');
    setIsAddingCustom(false);
    showToast?.(`Penerima "${newRec.name}" ditambahkan!`);
  };

  const handleToggleSelect = (id) => {
    setRecipients(prev => prev.map(r => r.id === id ? { ...r, selected: !r.selected } : r));
  };

  const handleDeleteRecipient = (id) => {
    setRecipients(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* ── HEADER MODAL ── */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 border border-white/20 shadow-inner">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight">Kirim Laporan Berkala via WhatsApp</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white/25 text-white uppercase tracking-wider">
                  {periodLabel}
                </span>
              </div>
              <p className="text-xs text-emerald-100 font-medium">
                Kirim ringkasan eksekutif warta, pembaca, dan agenda portal resmi langsung ke kontak WhatsApp Dewan Redaksi & Pimpinan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── BODY ── */}
        <div className="p-6 overflow-y-auto space-y-6">

          {/* Metric Highlights Pill */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/80">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Warta Terbit</span>
              <span className="text-xl font-black text-emerald-900">{totalArticles} Artikel</span>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200/80">
              <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Total Pembaca</span>
              <span className="text-xl font-black text-blue-900">{totalViews.toLocaleString('id-ID')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Agenda Terjadwal</span>
              <span className="text-xl font-black text-amber-900">{totalAgendas} Acara</span>
            </div>
            <div className="p-3 rounded-2xl bg-purple-50/80 border border-purple-200/80">
              <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Jaringan DPD</span>
              <span className="text-xl font-black text-purple-900">{totalDpd} Provinsi</span>
            </div>
          </div>

          {/* Section 1: Target Penerima WhatsApp */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                  Target Kontak Penerima Laporan
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingCustom(v => !v)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingCustom ? 'Batal Tambah' : 'Tambah Kontak Baru'}</span>
              </button>
            </div>

            {/* Form Tambah Kontak Kustom */}
            {isAddingCustom && (
              <form onSubmit={handleAddCustomRecipient} className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3 animate-in fade-in duration-150">
                <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tambah Kontak Penerima (Pimpinan / Dewan Kehormatan)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Nama Lengkap (Cth: Bpk Hartarto)"
                    value={newCustomName}
                    onChange={(e) => setNewCustomName(e.target.value)}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-medium"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nomor WhatsApp (Cth: +62812...)"
                    value={newCustomPhone}
                    onChange={(e) => setNewCustomPhone(e.target.value)}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Peran / Jabatan (Opsional)"
                    value={newCustomRole}
                    onChange={(e) => setNewCustomRole(e.target.value)}
                    className="px-3 py-2 bg-white border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-medium"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingCustom(false)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambahkan ke Daftar</span>
                  </button>
                </div>
              </form>
            )}

            {/* List Penerima */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recipients.map((rec) => {
                const isChecked = Boolean(rec.selected);
                const clean = rec.cleanPhone || cleanWaNumber(rec.phone);
                return (
                  <div
                    key={rec.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                      isChecked
                        ? 'bg-emerald-50/70 border-emerald-300 shadow-2xs'
                        : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(rec.id)}
                          className="mt-0.5 w-4 h-4 text-emerald-600 rounded-md focus:ring-emerald-500 border-gray-300 cursor-pointer"
                        />
                        <div>
                          <div className="text-xs font-black text-gray-900 flex items-center gap-1">
                            <span>{rec.name}</span>
                            {isChecked && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                          </div>
                          <span className="text-[10px] text-gray-500 font-medium block">{rec.role}</span>
                          <span className="text-[11px] font-mono font-bold text-emerald-700 block mt-0.5">
                            {rec.phone}
                          </span>
                        </div>
                      </label>
                      {rec.id.startsWith('custom-') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteRecipient(rec.id)}
                          className="p-1 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-white cursor-pointer"
                          title="Hapus kontak ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSendSingle(rec)}
                      className="w-full py-1.5 px-2 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 text-emerald-800 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kirim ke {rec.name.split(' ')[0]}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Catatan Pengantar Opsional */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Catatan Pengantar (Opsional)
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Cth: Berikut kami sampaikan laporan kinerja bulanan portal DPP WALUBI..."
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-emerald-600 font-medium"
            />
            <span className="text-[10px] text-gray-400 block">
              Catatan ini akan disematkan di bagian atas pesan WhatsApp sebagai pengantar resmi.
            </span>
          </div>

          {/* Section 3: Live Preview Teks WhatsApp */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pratinjau Format Pesan WhatsApp</span>
              </span>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-500" />
                    <span>Salin Format Pesan</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-gray-900 text-emerald-400 font-mono text-xs leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap select-all border border-gray-800 shadow-inner">
              {previewMessage}
            </div>
          </div>

        </div>

        {/* ── FOOTER ACTIONS ── */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Format pesan terverifikasi resmi oleh Super Administrator DPP WALUBI</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Tutup
            </button>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedText ? 'Tersalin' : 'Salin Teks'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendAll}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer hover:shadow-lg"
            >
              <Send className="w-4 h-4" />
              <span>Kirim ke Semua Penerima Terpilih ({recipients.filter(r => r.selected).length})</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
