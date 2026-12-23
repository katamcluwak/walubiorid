import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  Phone,
  User,
  Settings,
  Send,
  ExternalLink,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  X,
  AlertCircle,
  RefreshCw,
  Eye,
  ShieldCheck,
  Layers,
  Sparkles
} from 'lucide-react';
import { fetchCuratorWaConfigApi, saveCuratorWaConfigApi, notifyCuratorWaApi } from '../../services/api';
import { cleanWaNumber } from '../../utils/whatsappHelper';

const DEFAULT_CURATORS = [
  {
    id: 'curator-rusidi',
    name: 'Rusidi',
    phone: '+620818787372',
    cleanPhone: '62818787372',
    role: 'Dewan Redaksi',
    active: true
  },
  {
    id: 'curator-yoga',
    name: 'Yoga',
    phone: '+6285719447776',
    cleanPhone: '6285719447776',
    role: 'Kurator Warta',
    active: true
  },
  {
    id: 'curator-dwipo',
    name: 'Dwipo',
    phone: '+6285331383980',
    cleanPhone: '6285331383980',
    role: 'Redaksi Konten',
    active: true
  }
];

export const DEFAULT_TEMPLATE = `🔔 *Pemberitahuan Pratayang Berita (Perlu Kurasi Admin)*

Halo Bpk/Ibu *{curator_name}*,

Terdapat usulan draf warta kegiatan kebajikan umat Buddha dari *Kontributor Berita* yang memerlukan kurasi dan persetujuan redaksi sebelum tayang:

📰 *Judul:* {title}
✍️ *Pengusul / Kontributor:* {author}
📅 *Waktu Pengusulan:* {date}
🌐 *Kategori:* {category}
🔗 *Link Pratayang:* {preview_url}

Silakan tinjau dan lakukan kurasi pada Panel Admin Portal DPP WALUBI.
Terima kasih.`;

export default function CuratorWhatsAppModal({
  isOpen,
  onClose,
  article = null,
  initialTab = 'send', // 'send' | 'settings'
  showToast
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Configuration state
  const [waEnabled, setWaEnabled] = useState(true);
  const [curators, setCurators] = useState(DEFAULT_CURATORS);
  const [messageTemplate, setMessageTemplate] = useState(DEFAULT_TEMPLATE);

  // Add / Edit curator form state
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState('Dewan Redaksi');

  // Load config on modal open
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    setActiveTab(initialTab);

    const loadConfig = async () => {
      setLoading(true);
      try {
        const res = await fetchCuratorWaConfigApi();
        if (!isMounted) return;
        if (res && res.success && res.config) {
          setWaEnabled(res.config.enabled !== false);
          setCurators(Array.isArray(res.config.recipients) && res.config.recipients.length > 0 ? res.config.recipients : DEFAULT_CURATORS);
          setMessageTemplate(res.config.messageTemplate || DEFAULT_TEMPLATE);
        } else {
          // Fallback local storage
          const local = localStorage.getItem('walubi_curator_wa_config');
          if (local) {
            const parsed = JSON.parse(local);
            setWaEnabled(parsed.enabled !== false);
            setCurators(parsed.recipients || DEFAULT_CURATORS);
            setMessageTemplate(parsed.messageTemplate || DEFAULT_TEMPLATE);
          }
        }
      } catch (err) {
        console.warn('Gagal memuat konfigurasi WA kurator:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadConfig();
    return () => {
      isMounted = false;
    };
  }, [isOpen, initialTab]);

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const payload = {
        enabled: waEnabled,
        recipients: curators,
        messageTemplate
      };
      localStorage.setItem('walubi_curator_wa_config', JSON.stringify(payload));
      const res = await saveCuratorWaConfigApi(payload);
      if (res && res.success) {
        if (showToast) showToast('Pengaturan nomor WhatsApp kurator berhasil disimpan!', 'success');
        setActiveTab('send');
      } else {
        if (showToast) showToast('Pengaturan tersimpan secara lokal.');
      }
    } catch (err) {
      if (showToast) showToast('Gagal menyimpan: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Build message for specific curator
  const getMessageForCurator = (curatorName) => {
    const title = article?.title || 'Kegiatan Kebajikan Umat Buddha di Vihara';
    const author = article?.author || article?.kontributor || 'Kontributor Berita WALUBI';
    const date = article?.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const category = article?.category || 'Warta Nasional';
    const origin = window.location.origin || 'http://localhost:5173';
    const previewUrl = article?.id
      ? `${origin}/admin?tab=berita&preview=${article.id}`
      : `${origin}/admin?tab=berita`;

    return messageTemplate
      .replace(/{curator_name}/g, curatorName || 'Kurator')
      .replace(/{title}/g, title)
      .replace(/{author}/g, author)
      .replace(/{date}/g, date)
      .replace(/{category}/g, category)
      .replace(/{preview_url}/g, previewUrl);
  };

  // Dispatch single curator WA
  const handleSendToCurator = (curator) => {
    const clean = cleanWaNumber(curator.phone || curator.cleanPhone);
    const text = getMessageForCurator(curator.name);
    const waUrl = `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    // Notify backend log
    notifyCuratorWaApi({ articleId: article?.id, curatorId: curator.id }).catch(() => {});
    if (showToast) showToast(`Membuka WhatsApp ke ${curator.name} (${curator.phone})...`);
  };

  // Dispatch to all active curators
  const handleSendToAll = () => {
    const activeCurators = curators.filter((c) => c.active);
    if (activeCurators.length === 0) {
      if (showToast) showToast('Tidak ada nomor kurator aktif yang dipilih.', 'error');
      return;
    }

    activeCurators.forEach((curator, idx) => {
      setTimeout(() => {
        const clean = cleanWaNumber(curator.phone || curator.cleanPhone);
        const text = getMessageForCurator(curator.name);
        const waUrl = `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }, idx * 600);
    });

    if (showToast) showToast(`Membuka WhatsApp untuk ${activeCurators.length} kurator (Rusidi, Yoga, Dwipo)...`, 'success');
  };

  // Copy sample message
  const handleCopySample = () => {
    const text = getMessageForCurator('Dewan Redaksi');
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
    if (showToast) showToast('Format pesan pratayang berhasil disalin!');
  };

  // Add or update curator in list
  const handleAddOrUpdateCurator = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      if (showToast) showToast('Nama dan nomor WhatsApp wajib diisi.', 'error');
      return;
    }

    if (editingId) {
      setCurators((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: newName.trim(),
                phone: newPhone.trim(),
                cleanPhone: cleanWaNumber(newPhone),
                role: newRole.trim()
              }
            : c
        )
      );
      setEditingId(null);
      if (showToast) showToast('Data kurator diperbarui.');
    } else {
      const newEntry = {
        id: `curator-${Date.now()}`,
        name: newName.trim(),
        phone: newPhone.trim(),
        cleanPhone: cleanWaNumber(newPhone),
        role: newRole.trim() || 'Dewan Redaksi',
        active: true
      };
      setCurators((prev) => [...prev, newEntry]);
      if (showToast) showToast(`Kurator ${newEntry.name} berhasil ditambahkan.`);
    }

    setNewName('');
    setNewPhone('');
    setNewRole('Dewan Redaksi');
  };

  const handleStartEdit = (curator) => {
    setEditingId(curator.id);
    setNewName(curator.name);
    setNewPhone(curator.phone);
    setNewRole(curator.role || 'Dewan Redaksi');
  };

  const handleDeleteCurator = (id, name) => {
    if (window.confirm(`Hapus ${name} dari daftar penerima notifikasi pratayang?`)) {
      setCurators((prev) => prev.filter((c) => c.id !== id));
      if (showToast) showToast(`Kurator ${name} dihapus.`);
    }
  };

  const handleToggleActive = (id) => {
    setCurators((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-emerald-300 dark:border-zinc-700 overflow-hidden flex flex-col max-h-[92vh] text-slate-800 dark:text-gray-100">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white flex items-center justify-between border-b border-emerald-500/20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white truncate">
                  Pemberitahuan Pratayang WhatsApp
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
                  Kurasi Admin
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                Diteruskan ke Tim Kurasi: <strong>Rusidi, Yoga, Dwipo</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-zinc-800/80 border-b border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('send')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'send'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-700 text-slate-700 dark:text-gray-200 hover:bg-slate-100'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Pratayang ({curators.filter((c) => c.active).length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-700 text-slate-700 dark:text-gray-200 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan Nomor & Format</span>
            </button>
          </div>

          <span className="text-[10px] font-bold text-slate-500 dark:text-gray-400 hidden sm:inline">
            Kontributor Berita • Perlu Kurasi
          </span>
        </div>

        {/* Body Area */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'send' ? (
            <div className="space-y-5">
              {/* Context Article Box */}
              {article ? (
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      Draf Artikel Kontributor Perlu Kurasi:
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                      ID #{article.id}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-amber-100 leading-snug">
                    {article.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-gray-300 pt-1">
                    <span>Pengusul: <strong>{article.author || 'Kontributor'}</strong></span>
                    <span>•</span>
                    <span>Kategori: <strong>{article.category || 'Warta'}</strong></span>
                    <span>•</span>
                    <span>Waktu: <strong>{article.date || 'Hari ini'}</strong></span>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs text-slate-600 dark:text-gray-300">
                  <p>
                    Kirimkan notifikasi pratayang warta kegiatan kebajikan umat Buddha ke WhatsApp kurator redaksi DPP WALUBI agar segera ditinjau dan divalidasi.
                  </p>
                </div>
              )}

              {/* Curators List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    Pilih Kurator Penerima WhatsApp:
                  </span>
                  <button
                    type="button"
                    onClick={handleSendToAll}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim ke Semua Kurator</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {curators.map((c) => (
                    <div
                      key={c.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                        c.active
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700 opacity-60'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-sm text-slate-900 dark:text-white">
                            {c.name}
                          </span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                        <p className="text-[11px] font-mono text-emerald-800 dark:text-emerald-300 font-bold">
                          {c.phone}
                        </p>
                        <span className="inline-block px-2 py-0.5 rounded-md text-[9px] font-bold bg-white dark:bg-zinc-800 border border-emerald-200 text-emerald-700 dark:text-emerald-300">
                          {c.role || 'Dewan Redaksi'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSendToCurator(c)}
                        className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Kirim WA ke {c.name}</span>
                        <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sample Message Preview Box */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                    Format Pesan yang Akan Dikirim:
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySample}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedText ? 'Tersalin!' : 'Salin Pesan'}</span>
                  </button>
                </div>

                <pre className="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto border border-slate-700">
                  {getMessageForCurator('Dewan Redaksi')}
                </pre>
              </div>
            </div>
          ) : (
            /* Settings Tab */
            <div className="space-y-6">
              {/* Master Toggle */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-zinc-800 border border-emerald-200 dark:border-zinc-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-slate-900 dark:text-white block">
                    Pemberitahuan Pratayang WhatsApp Otomatis
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-gray-400">
                    Aktifkan pengiriman pemberitahuan pratayang ke dewan kurasi untuk draf kontributor
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={waEnabled}
                    onChange={(e) => setWaEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Curators Management Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                    Daftar Nomor WhatsApp Kurator Berita:
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Total {curators.length} Kurator Terdaftar
                  </span>
                </div>

                <div className="space-y-2">
                  {curators.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(c.id)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                            c.active ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-transparent'
                          }`}
                          title={c.active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div>
                          <span className="font-black text-slate-900 dark:text-white block">
                            {c.name}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
                            {c.phone}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-slate-600 dark:text-gray-300">
                          {c.role || 'Redaksi'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(c)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white dark:hover:bg-zinc-700 cursor-pointer"
                          title="Edit kurator"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCurator(c.id, c.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white dark:hover:bg-zinc-700 cursor-pointer"
                          title="Hapus kurator"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add / Edit Form */}
                <form
                  onSubmit={handleAddOrUpdateCurator}
                  className="p-4 rounded-2xl bg-white dark:bg-zinc-800 border-2 border-dashed border-emerald-300 dark:border-zinc-700 space-y-3"
                >
                  <span className="font-bold text-xs text-emerald-900 dark:text-emerald-300 block">
                    {editingId ? 'Edit Data Kurator' : '+ Tambah Nomor Kurator Baru'}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Nama Kurator (misal: Rusidi)"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="Nomor WA (misal: +62818787372)"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="Peran (misal: Dewan Redaksi)"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setNewName('');
                          setNewPhone('');
                          setNewRole('Dewan Redaksi');
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-700"
                      >
                        Batal Edit
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{editingId ? 'Simpan Perubahan Kurator' : 'Tambahkan ke Daftar'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Template Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-xs text-slate-800 dark:text-white uppercase tracking-wider block">
                    Format Pesan WhatsApp Pratayang:
                  </label>
                  <button
                    type="button"
                    onClick={() => setMessageTemplate(DEFAULT_TEMPLATE)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline"
                  >
                    Kembalikan ke Format Standar
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="w-full p-3.5 rounded-2xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />

                <span className="text-[10px] text-slate-500 block">
                  Tag pengganti otomatis: <code>{`{curator_name}`}</code>, <code>{`{title}`}</code>, <code>{`{author}`}</code>, <code>{`{date}`}</code>, <code>{`{category}`}</code>, <code>{`{preview_url}`}</code>.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-zinc-800/80 border-t border-slate-200 dark:border-zinc-700 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 dark:text-gray-400">
            {curators.filter((c) => c.active).length} nomor aktif siap menerima notifikasi kurasi
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-600 text-slate-700 dark:text-gray-200 font-bold text-xs border border-slate-200 dark:border-zinc-600 cursor-pointer"
            >
              Tutup
            </button>

            {activeTab === 'settings' ? (
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendToAll}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim ke Semua Kurator</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
