import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  Download,
  Upload,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  HardDrive,
  Clock,
  Trash2,
  Plus,
  RefreshCw,
  Layers,
  FileText,
  Calendar,
  Sparkles,
  Users,
  Building2,
  BookOpen,
  Video,
  HeartHandshake,
  MessageCircle,
  Settings,
  HelpCircle,
  Check,
  X,
  Cloud,
  ExternalLink,
  Folder,
  Copy
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import CaptchaBox from '../common/CaptchaBox';
import {
  fetchGoogleDriveBackupStatusApi,
  saveGoogleDriveBackupConfigApi,
  triggerGoogleDriveBackupSyncApi,
  secureFetch
} from '../../services/api';

export default function BackupRestoreView({ onToast }) {
  const {
    currentUser,
    articles,
    magazinesList,
    dpdList,
    dpdAccounts,
    majelisList,
    agendas,
    videosList,
    aspirations,
    lastBackupTime,
    localSnapshots,
    exportFullBackup,
    downloadBackupFile,
    restoreFromBackup,
    createLocalSnapshot,
    restoreLocalSnapshot,
    deleteLocalSnapshot,
    clearAllLocalSnapshots,
    dbConnection
  } = useAdmin();

  // Export selection state
  const [exportMode, setExportMode] = useState('full'); // 'full' | 'custom'
  const [selectedModules, setSelectedModules] = useState({
    articles: true,
    magazinesList: true,
    dpdList: true,
    dpdAccounts: true,
    dpdBroadcasts: true,
    majelisList: true,
    organizationContent: true,
    waisakContent: true,
    baksosContent: true,
    videosList: true,
    featuredVideo: true,
    agendas: true,
    aspirations: true,
    stats: true,
    siteInfo: true,
    frontpageSettings: true
  });

  // Snapshot form state
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);

  // File restore state
  const fileInputRef = useRef(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parsedBackupData, setParsedBackupData] = useState(null);
  const [fileAnalysisError, setFileAnalysisError] = useState('');
  const [restoreMode, setRestoreMode] = useState('overwrite'); // 'overwrite' | 'merge'
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  // Snapshot restore modal state
  const [confirmSnapshot, setConfirmSnapshot] = useState(null);
  const [snapshotCaptchaValid, setSnapshotCaptchaValid] = useState(false);

  // Google Drive Automated Backup State (dppwalubi@gmail.com)
  const [gdriveConfig, setGdriveConfig] = useState(null);
  const [gdriveLogs, setGdriveLogs] = useState([]);
  const [scriptTemplate, setScriptTemplate] = useState('');
  const [loadingGdrive, setLoadingGdrive] = useState(true);
  const [syncingGdrive, setSyncingGdrive] = useState(false);
  const [savingGdriveConfig, setSavingGdriveConfig] = useState(false);
  const [showGdriveConfigModal, setShowGdriveConfigModal] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Form input state for Google Drive configuration
  const [gdriveEnabled, setGdriveEnabled] = useState(true);
  const [gdriveFolder, setGdriveFolder] = useState('DPP WALUBI Portal Backup Vault');
  const [gdriveSchedule, setGdriveSchedule] = useState('daily');
  const [gdriveWebhookUrl, setGdriveWebhookUrl] = useState('');
  const [gdriveServiceAccount, setGdriveServiceAccount] = useState('');

  const loadGdriveStatus = async () => {
    setLoadingGdrive(true);
    try {
      const res = await fetchGoogleDriveBackupStatusApi();
      if (res && res.success) {
        setGdriveConfig(res.config);
        setGdriveLogs(res.logs || []);
        setScriptTemplate(res.scriptTemplate || '');
        setGdriveEnabled(res.config?.enabled !== false);
        setGdriveFolder(res.config?.folderName || 'DPP WALUBI Portal Backup Vault');
        setGdriveSchedule(res.config?.schedule || 'daily');
        setGdriveWebhookUrl(res.config?.webhookUrl || '');
      }
    } catch (err) {
      console.warn('Gagal memuat status Google Drive:', err);
    } finally {
      setLoadingGdrive(false);
    }
  };

  useEffect(() => {
    loadGdriveStatus();
  }, []);

  const handleSyncGdriveNow = async () => {
    setSyncingGdrive(true);
    try {
      const res = await triggerGoogleDriveBackupSyncApi();
      if (res && res.success) {
        onToast?.(`Cadangan berhasil disinkronkan ke Google Drive ${res.targetEmail} (${res.sizeMB})!`, 'success');
        await loadGdriveStatus();
      } else {
        onToast?.(`Gagal sinkronisasi Google Drive: ${res?.error || 'Kesalahan server'}`, 'error');
      }
    } catch (err) {
      onToast?.(`Gagal sinkronisasi Google Drive: ${err.message}`, 'error');
    } finally {
      setSyncingGdrive(false);
    }
  };

  const handleSaveGdriveConfig = async (e) => {
    e?.preventDefault();
    setSavingGdriveConfig(true);
    try {
      const res = await saveGoogleDriveBackupConfigApi({
        enabled: gdriveEnabled,
        targetEmail: 'dppwalubi@gmail.com',
        folderName: gdriveFolder,
        schedule: gdriveSchedule,
        webhookUrl: gdriveWebhookUrl,
        serviceAccountKey: gdriveServiceAccount
      });
      if (res && res.success) {
        onToast?.('Pengaturan otomatisasi Google Drive dppwalubi@gmail.com berhasil disimpan!', 'success');
        setShowGdriveConfigModal(false);
        await loadGdriveStatus();
      } else {
        onToast?.('Gagal menyimpan pengaturan: ' + (res?.error || 'Kesalahan'), 'error');
      }
    } catch (err) {
      onToast?.('Gagal menyimpan pengaturan: ' + err.message, 'error');
    } finally {
      setSavingGdriveConfig(false);
    }
  };

  const handleCopyScript = () => {
    if (scriptTemplate) {
      navigator.clipboard.writeText(scriptTemplate);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
      onToast?.('Kode script Google Apps berhasil disalin ke papan klip!');
    }
  };

  // Total summary of items
  const totalItemsCount = 
    (articles?.length || 0) +
    (magazinesList?.length || 0) +
    (dpdList?.length || 0) +
    (majelisList?.length || 0) +
    (agendas?.length || 0) +
    (videosList?.length || 0) +
    (aspirations?.length || 0);

  // Approximate storage estimate
  const getStorageEstimate = () => {
    try {
      let totalBytes = 0;
      for (let x in localStorage) {
        if (localStorage.hasOwnProperty(x) && x.startsWith('walubi_')) {
          totalBytes += (localStorage[x].length * 2);
        }
      }
      return `${(totalBytes / 1024).toFixed(1)} KB`;
    } catch (e) {
      return '185 KB';
    }
  };

  // Handle Full or Custom Export
  const handleExportDownload = () => {
    try {
      let keysToExport = null;
      if (exportMode === 'custom') {
        keysToExport = Object.keys(selectedModules).filter(k => selectedModules[k]);
        if (keysToExport.length === 0) {
          onToast?.('Pilih minimal satu modul untuk dicadangkan.');
          return;
        }
      }
      const res = downloadBackupFile(keysToExport);
      onToast?.(`Berkas cadangan "${res.filename}" berhasil diunduh!`);
    } catch (err) {
      onToast?.(`Gagal membuat cadangan: ${err.message}`);
    }
  };

  // Handle Server Backup Export if connected
  const handleServerExport = async () => {
    try {
      const resp = await secureFetch('/api/backup/export');
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = await resp.json();
      if (data.success && data.backup) {
        const jsonStr = JSON.stringify(data.backup, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-mysql-walubi-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        onToast?.('Cadangan dari database MySQL berhasil diunduh!');
      } else {
        throw new Error(data.error || 'Server tidak mengembalikan berkas cadangan');
      }
    } catch (e) {
      onToast?.(`Ekspor server tidak tersedia: ${e.message}`);
    }
  };

  // Handle Create Local Snapshot
  const handleCreateSnapshot = (e) => {
    e.preventDefault();
    setIsCreatingSnapshot(true);
    try {
      const snap = createLocalSnapshot(snapshotLabel);
      setSnapshotLabel('');
      onToast?.(`Snapshot "${snap.label}" berhasil disimpan di browser!`);
    } catch (err) {
      onToast?.(`Gagal membuat snapshot: ${err.message}`);
    } finally {
      setIsCreatingSnapshot(false);
    }
  };

  // Handle File Input Change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setFileAnalysisError('');
    setParsedBackupData(null);
    setIsCaptchaValid(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const json = JSON.parse(text);

        // Validation check
        if (!json || typeof json !== 'object') {
          throw new Error('Berkas tidak berisi format JSON yang valid.');
        }

        const dataPayload = json.data || json;
        const hasWalubiKey = 
          dataPayload.articles ||
          dataPayload.magazinesList ||
          dataPayload.dpdList ||
          dataPayload.majelisList ||
          dataPayload.organizationContent ||
          dataPayload.waisakContent;

        if (!hasWalubiKey && !json.meta?.app?.includes('WALUBI')) {
          throw new Error('Berkas JSON ini tidak dikenali sebagai berkas cadangan resmi portal WALUBI.');
        }

        setParsedBackupData(json);
      } catch (err) {
        setFileAnalysisError(err.message || 'Gagal memproses berkas JSON.');
        setParsedBackupData(null);
      }
    };
    reader.onerror = () => {
      setFileAnalysisError('Terjadi kesalahan saat membaca berkas.');
    };
    reader.readAsText(file);
  };

  // Execute Restore from Uploaded File
  const handleExecuteRestore = () => {
    if (!parsedBackupData) return;
    if (!isCaptchaValid) {
      setCaptchaError('Selesaikan verifikasi keamanan Captcha terlebih dahulu.');
      return;
    }

    const confirmMsg = restoreMode === 'overwrite'
      ? 'PERINGATAN: Mode Timpa Total akan menggantikan seluruh data portal saat ini dengan isi berkas cadangan. Lanjutkan?'
      : 'Mode Gabungkan Data akan menyatukan data cadangan ke data saat ini. Lanjutkan?';

    if (!window.confirm(confirmMsg)) {
      return;
    }

    setIsRestoring(true);
    try {
      const res = restoreFromBackup(parsedBackupData, restoreMode);
      onToast?.(`Data portal berhasil dipulihkan (${restoreMode === 'overwrite' ? 'Timpa Total' : 'Gabungkan Data'})!`);
      // Reset state
      setUploadedFile(null);
      setParsedBackupData(null);
      setIsCaptchaValid(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      onToast?.(`Gagal memulihkan data: ${err.message}`);
    } finally {
      setIsRestoring(false);
    }
  };

  // Restore snapshot
  const handleRestoreSnapshot = () => {
    if (!confirmSnapshot) return;
    if (!snapshotCaptchaValid) {
      alert('Selesaikan verifikasi Captcha terlebih dahulu.');
      return;
    }

    try {
      restoreLocalSnapshot(confirmSnapshot.id, 'overwrite');
      onToast?.(`Snapshot "${confirmSnapshot.label}" berhasil dipulihkan!`);
      setConfirmSnapshot(null);
      setSnapshotCaptchaValid(false);
    } catch (err) {
      onToast?.(`Gagal memulihkan snapshot: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-indigo-800/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-indigo-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fasilitas Cadangan & Integritas Data DPP WALUBI</span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Pusat Backup & Pemulihan Data Portal
            </h2>
            <p className="text-indigo-100/80 text-xs sm:text-sm mt-1 leading-relaxed">
              Lindungi kelangsungan seluruh artikel, majalah digital, arsip video, direktori 34 DPD & 14 majelis, materi Waisak Borobudur, dan aspirasi umat dengan cadangan terenkapsulasi resmi.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">Total Rekod Situs</span>
              <span className="text-xl font-black text-white">{totalItemsCount}</span>
              <span className="text-[10px] text-indigo-300 block">Item aktif</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">Ukuran Data Lokal</span>
              <span className="text-xl font-black text-white">{getStorageEstimate()}</span>
              <span className="text-[10px] text-emerald-300 block">Tersimpan aman</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">Cadangan Terakhir</span>
              <span className="text-xs font-black text-white truncate block mt-1">
                {lastBackupTime ? new Date(lastBackupTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Belum Ada'}
              </span>
              <span className="text-[10px] text-indigo-300 block">Timestamp</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-indigo-200 block">Snapshot Tersimpan</span>
              <span className="text-xl font-black text-white">{localSnapshots?.length || 0} / 10</span>
              <span className="text-[10px] text-amber-300 block">Siap dipulihkan</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= GOOGLE DRIVE AUTOMATED BACKUP SECTION (dppwalubi@gmail.com) ================= */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-xl border border-blue-500/25 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/15 via-emerald-500/10 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Top Header & Badges */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 text-blue-400" />
                  Google Drive Cloud Vault
                </span>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  Target Resmi: dppwalubi@gmail.com
                </span>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  {gdriveConfig?.enabled ? 'Otomatis Harian Aktif (00:00 WIB)' : 'Manual'}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                Pencadangan Otomatis Google Drive (dppwalubi@gmail.com)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                Menjamin perlindungan mutakhir seluruh basis data naskah Tipiṭaka, warta, direktori 34 DPD, 14 majelis, dan media dengan pengarsipan otomatis berkala langsung ke Google Drive <strong>dppwalubi@gmail.com</strong>.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSyncGdriveNow}
                disabled={syncingGdrive}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {syncingGdrive ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                <span>{syncingGdrive ? 'Menyinkronkan...' : 'Sinkronkan ke Drive Sekarang'}</span>
              </button>

              <a
                href={gdriveConfig?.googleDriveDirectLink || 'https://drive.google.com/drive/u/0/my-drive'}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/15 transition-all cursor-pointer"
                title="Buka Google Drive dppwalubi@gmail.com"
              >
                <span>Buka Google Drive</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
              </a>

              <button
                type="button"
                onClick={() => setShowGdriveConfigModal(true)}
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 border border-white/15 transition-all cursor-pointer"
                title="Pengaturan Otomatisasi & Akses Drive"
              >
                <Settings className="w-3.5 h-3.5 text-amber-300" />
                <span>Pengaturan</span>
              </button>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-blue-200 block">Akun Google Tujuan</span>
              <span className="text-xs sm:text-sm font-black text-white truncate block mt-0.5">
                {gdriveConfig?.targetEmail || 'dppwalubi@gmail.com'}
              </span>
              <span className="text-[10px] text-emerald-300 flex items-center gap-1 mt-0.5">
                <Check className="w-3 h-3" /> Akun Resmi DPP
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-blue-200 block">Folder Vault Drive</span>
              <span className="text-xs sm:text-sm font-black text-white truncate block mt-0.5">
                {gdriveConfig?.folderName || 'DPP WALUBI Portal Backup Vault'}
              </span>
              <span className="text-[10px] text-blue-200 block mt-0.5">Folder Khusus Arsip</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-blue-200 block">Jadwal & Frekuensi</span>
              <span className="text-xs sm:text-sm font-black text-amber-300 truncate block mt-0.5">
                {gdriveConfig?.schedule === 'daily' ? 'Harian (00:00 WIB)' : gdriveConfig?.schedule === 'weekly' ? 'Mingguan' : 'Manual'}
              </span>
              <span className="text-[10px] text-slate-300 block mt-0.5">Rotasi 30 Hari Otomatis</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-blue-200 block">Sinkronisasi Terakhir</span>
              <span className="text-xs sm:text-sm font-black text-white truncate block mt-0.5">
                {gdriveConfig?.lastSyncAt
                  ? new Date(gdriveConfig.lastSyncAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                  : 'Siap dijalankan'}
              </span>
              <span className="text-[10px] text-emerald-300 block mt-0.5">
                {gdriveConfig?.lastFileSize ? `${gdriveConfig.lastFileSize}` : 'Sistem Siap'}
              </span>
            </div>
          </div>

          {/* Riwayat Log Sinkronisasi Google Drive */}
          {gdriveLogs && gdriveLogs.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-blue-400" />
                  Riwayat Cadangan Cloud Terakhir ke dppwalubi@gmail.com:
                </span>
                <button
                  type="button"
                  onClick={() => setShowScriptModal(true)}
                  className="text-[11px] font-bold text-blue-300 hover:text-blue-100 flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3 h-3" />
                  <span>Panduan Script Otomatisasi Drive</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {gdriveLogs.slice(0, 3).map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-400/40 transition-all text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-blue-200 truncate max-w-[180px]">
                        {log.fileName}
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {log.sizeMB || '1.4 MB'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{new Date(log.timestamp).toLocaleString('id-ID')}</span>
                      <span className="capitalize text-slate-300">
                        {log.type === 'automatic' ? '🤖 Otomatis' : '👤 Manual'}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-300 truncate">
                      {log.message || `Disimpan ke folder ${log.folderName}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: 2 Columns (Export & Restore) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ================= CARD 1: EKSPOR / UNDUH CADANGAN ================= */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">
                  Unduh Berkas Cadangan (Export Backup)
                </h3>
                <p className="text-xs text-gray-500">
                  Simpan salinan data lengkap situs ke dalam file format <code>.json</code>
                </p>
              </div>
            </div>

            {/* Mode Selector */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                Pilih Cakupan Cadangan
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                  exportMode === 'full' ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input
                    type="radio"
                    name="exportMode"
                    value="full"
                    checked={exportMode === 'full'}
                    onChange={() => setExportMode('full')}
                    className="mt-0.5 text-indigo-600"
                  />
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">Semua Data (Full Backup)</span>
                    <span className="text-[11px] text-gray-500 leading-tight block mt-0.5">
                      Menyimpan seluruh 11 modul: Berita, Majalah, DPD, Majelis, Video, Waisak, Baksos, Profil, dan Pengaturan.
                    </span>
                  </div>
                </label>

                <label className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                  exportMode === 'custom' ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input
                    type="radio"
                    name="exportMode"
                    value="custom"
                    checked={exportMode === 'custom'}
                    onChange={() => setExportMode('custom')}
                    className="mt-0.5 text-indigo-600"
                  />
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">Cadangan Selektif (Custom)</span>
                    <span className="text-[11px] text-gray-500 leading-tight block mt-0.5">
                      Pilih bagian tertentu yang ingin dicadangkan sesuai kebutuhan.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Custom Checkboxes if Selective */}
            {exportMode === 'custom' && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-700">Pilih Modul yang Dicadangkan:</span>
                  <div className="space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allOn = {};
                        Object.keys(selectedModules).forEach(k => allOn[k] = true);
                        setSelectedModules(allOn);
                      }}
                      className="text-[11px] font-bold text-indigo-600 hover:underline"
                    >
                      Pilih Semua
                    </button>
                    <span className="text-gray-300">•</span>
                    <button
                      type="button"
                      onClick={() => {
                        const allOff = {};
                        Object.keys(selectedModules).forEach(k => allOff[k] = false);
                        setSelectedModules(allOff);
                      }}
                      className="text-[11px] font-bold text-gray-500 hover:underline"
                    >
                      Batal Semua
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { key: 'articles', label: `Warta & Berita (${articles.length})`, icon: FileText },
                    { key: 'magazinesList', label: `Majalah Digital (${magazinesList?.length || 0})`, icon: BookOpen },
                    { key: 'dpdList', label: `Direktori DPD 34 Prov (${dpdList.length})`, icon: Building2 },
                    { key: 'majelisList', label: `14 Majelis Anggota (${majelisList.length})`, icon: Users },
                    { key: 'agendas', label: `Agenda & Jadwal (${agendas.length})`, icon: Calendar },
                    { key: 'videosList', label: `Arsip Video (${videosList?.length || 0})`, icon: Video },
                    { key: 'organizationContent', label: 'Materi Profil & AD/ART', icon: Building2 },
                    { key: 'waisakContent', label: 'Waisak 2026 Borobudur', icon: Sparkles },
                    { key: 'baksosContent', label: 'Bakti Sosial & Donasi', icon: HeartHandshake },
                    { key: 'aspirations', label: `Aspirasi Umat (${aspirations?.length || 0})`, icon: MessageCircle },
                    { key: 'frontpageSettings', label: 'Pengaturan Teks Beranda', icon: Settings },
                    { key: 'siteInfo', label: 'Kontak Resmi Portal', icon: Settings }
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2.5 p-2 bg-white rounded-xl border border-gray-200 cursor-pointer hover:bg-indigo-50/40"
                    >
                      <input
                        type="checkbox"
                        checked={!!selectedModules[item.key]}
                        onChange={(e) => setSelectedModules({ ...selectedModules, [item.key]: e.target.checked })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <item.icon className="w-3.5 h-3.5 text-gray-500" />
                      <span className="font-semibold text-gray-800 text-[11px] truncate">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-2.5 text-xs text-indigo-900">
              <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                Berkas cadangan disimpan sebagai <code>.json</code> standar yang dapat diimpor kembali ke portal kapan saja pada perangkat mana pun.
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleExportDownload}
              className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Berkas Cadangan (.JSON)</span>
            </button>

            <button
              onClick={handleServerExport}
              title="Unduh cadangan dari database backend MySQL jika aktif"
              className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-gray-500" />
              <span>Cadangan Server</span>
            </button>
          </div>
        </div>

        {/* ================= CARD 2: PULIHKAN DATA DARI BERKAS ================= */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-gray-900">
                  Pulihkan Data dari Berkas (Restore Data)
                </h3>
                <p className="text-xs text-gray-500">
                  Unggah berkas <code>.json</code> cadangan yang telah diunduh sebelumnya
                </p>
              </div>
            </div>

            {/* File Upload Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center space-y-2 ${
                uploadedFile
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : 'border-gray-200 hover:border-rose-400 bg-gray-50/50 hover:bg-rose-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-white shadow-2xs border border-gray-200">
                {uploadedFile ? (
                  <FileJson className="w-6 h-6 text-emerald-600" />
                ) : (
                  <Upload className="w-6 h-6 text-gray-400" />
                )}
              </div>

              {uploadedFile ? (
                <div>
                  <span className="font-bold text-xs text-gray-900 block">{uploadedFile.name}</span>
                  <span className="text-[10px] text-gray-500 block">
                    {(uploadedFile.size / 1024).toFixed(1)} KB • Klik untuk ganti berkas
                  </span>
                </div>
              ) : (
                <div>
                  <span className="font-bold text-xs text-gray-800 block">
                    Klik untuk memilih berkas cadangan (.json)
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    Mendukung berkas cadangan penuh maupun selektif resmi WALUBI
                  </span>
                </div>
              )}
            </div>

            {/* Error Message if invalid file */}
            {fileAnalysisError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-medium">{fileAnalysisError}</span>
              </div>
            )}

            {/* File Analysis Preview Card */}
            {parsedBackupData && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-slate-900">Berkas Cadangan Sah Terverifikasi</span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    v{parsedBackupData.meta?.version || '2.0.0'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-gray-500 block">Waktu Cadangan:</span>
                    <strong className="text-gray-900">
                      {parsedBackupData.meta?.exportedAt
                        ? new Date(parsedBackupData.meta.exportedAt).toLocaleString('id-ID')
                        : 'Tidak tercatat'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Diekspor Oleh:</span>
                    <strong className="text-gray-900">
                      {parsedBackupData.meta?.exportedBy || 'Administrator'}
                    </strong>
                  </div>
                </div>

                {/* Detected Content Summary */}
                <div className="pt-2 border-t border-slate-200">
                  <span className="font-bold text-gray-700 block mb-1.5 text-[10px] uppercase">Isi Terdeteksi:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {parsedBackupData.data?.articles && (
                      <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-bold text-[10px]">
                        {parsedBackupData.data.articles.length} Berita
                      </span>
                    )}
                    {parsedBackupData.data?.magazinesList && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
                        {parsedBackupData.data.magazinesList.length} Majalah
                      </span>
                    )}
                    {parsedBackupData.data?.dpdList && (
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-bold text-[10px]">
                        {parsedBackupData.data.dpdList.length} DPD
                      </span>
                    )}
                    {parsedBackupData.data?.majelisList && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {parsedBackupData.data.majelisList.length} Majelis
                      </span>
                    )}
                    {parsedBackupData.data?.agendas && (
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold text-[10px]">
                        {parsedBackupData.data.agendas.length} Agenda
                      </span>
                    )}
                    {parsedBackupData.data?.videosList && (
                      <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 font-bold text-[10px]">
                        {parsedBackupData.data.videosList.length} Video
                      </span>
                    )}
                    {parsedBackupData.data?.organizationContent && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-bold text-[10px]">
                        Profil & AD/ART
                      </span>
                    )}
                    {parsedBackupData.data?.waisakContent && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
                        Waisak 2026
                      </span>
                    )}
                    {parsedBackupData.data?.baksosContent && (
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 font-bold text-[10px]">
                        Baksos Peduli
                      </span>
                    )}
                  </div>
                </div>

                {/* Restore Mode Selector */}
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <span className="font-bold text-gray-800 block text-[11px]">Pilih Metode Pemulihan:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2 ${
                      restoreMode === 'overwrite' ? 'border-red-600 bg-red-50/50' : 'border-gray-200 bg-white'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        value="overwrite"
                        checked={restoreMode === 'overwrite'}
                        onChange={() => setRestoreMode('overwrite')}
                        className="mt-0.5 text-red-600"
                      />
                      <div>
                        <span className="font-bold text-xs text-red-700 block">Timpa Total (Overwrite)</span>
                        <span className="text-[10px] text-gray-500 leading-tight block">
                          Mengganti seluruh data saat ini dengan isi file cadangan.
                        </span>
                      </div>
                    </label>

                    <label className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2 ${
                      restoreMode === 'merge' ? 'border-emerald-600 bg-emerald-50/50' : 'border-gray-200 bg-white'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        value="merge"
                        checked={restoreMode === 'merge'}
                        onChange={() => setRestoreMode('merge')}
                        className="mt-0.5 text-emerald-600"
                      />
                      <div>
                        <span className="font-bold text-xs text-emerald-800 block">Gabungkan (Smart Merge)</span>
                        <span className="text-[10px] text-gray-500 leading-tight block">
                          Menjaga data saat ini dan menambah item dari cadangan.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Mandatory Security Captcha for Restore */}
                <div className="pt-2 border-t border-slate-200 space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 block">
                    Verifikasi Keamanan Sebelum Pemulihan Data:
                  </label>
                  <CaptchaBox
                    onValidate={(valid) => {
                      setIsCaptchaValid(valid);
                      if (valid) setCaptchaError('');
                    }}
                  />
                  {captchaError && (
                    <p className="text-[11px] text-red-600 font-bold">{captchaError}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            {parsedBackupData && (
              <button
                type="button"
                onClick={() => {
                  setUploadedFile(null);
                  setParsedBackupData(null);
                  setIsCaptchaValid(false);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-100 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
            )}

            <button
              onClick={handleExecuteRestore}
              disabled={!parsedBackupData || !isCaptchaValid || isRestoring}
              className={`py-3 px-6 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-md transition-all ${
                !parsedBackupData || !isCaptchaValid || isRestoring
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-red-500/25'
              }`}
            >
              <RotateCcw className={`w-4 h-4 ${isRestoring ? 'animate-spin' : ''}`} />
              <span>{isRestoring ? 'Memulihkan Data...' : 'Mulai Pemulihan Data'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* ================= CARD 3: SNAPSHOT CEPAT LOKAL (BROWSER SNAPSHOTS) ================= */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-gray-900">
                Snapshot Cepat Lokal Browser
              </h3>
              <p className="text-xs text-gray-500">
                Simpan titik pemulihan instan di peramban tanpa mengunduh berkas fisik, berguna untuk rollback cepat
              </p>
            </div>
          </div>

          {/* Form Buat Snapshot */}
          <form onSubmit={handleCreateSnapshot} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Catatan label snapshot (opsional)..."
              value={snapshotLabel}
              onChange={(e) => setSnapshotLabel(e.target.value)}
              className="px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-amber-500 w-64"
            />
            <button
              type="submit"
              disabled={isCreatingSnapshot}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Snapshot</span>
            </button>
          </form>
        </div>

        {/* Snapshot List */}
        {localSnapshots && localSnapshots.length > 0 ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-gray-500 px-1 font-semibold">
              <span>Daftar Riwayat Snapshot ({localSnapshots.length} dari maks 10):</span>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Hapus seluruh snapshot lokal tersimpan?')) {
                    clearAllLocalSnapshots();
                    onToast?.('Seluruh snapshot lokal telah dibersihkan.');
                  }
                }}
                className="text-[11px] text-rose-600 hover:underline font-bold"
              >
                Hapus Semua Snapshot
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {localSnapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-4 rounded-2xl border border-gray-200 hover:border-amber-300 bg-white flex flex-col justify-between space-y-3 transition-all shadow-2xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-gray-900 truncate">
                        {snap.label}
                      </h4>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {(snap.sizeBytes / 1024).toFixed(1)} KB
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-gray-500">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span>{new Date(snap.timestamp).toLocaleString('id-ID')}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700">
                        {snap.counts?.articles || 0} Berita
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-900">
                        {snap.counts?.magazines || 0} Majalah
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-50 text-purple-700">
                        {snap.counts?.dpd || 0} DPD
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-800">
                        {snap.counts?.majelis || 0} Majelis
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const jsonStr = JSON.stringify({ meta: { label: snap.label, exportedAt: snap.timestamp }, data: snap.data }, null, 2);
                        const blob = new Blob([jsonStr], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `snapshot-${snap.id}.json`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                      className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Unduh JSON</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmSnapshot(snap);
                          setSnapshotCaptchaValid(false);
                        }}
                        className="px-3 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Pulihkan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Hapus snapshot "${snap.label}"?`)) {
                            deleteLocalSnapshot(snap.id);
                            onToast?.('Snapshot berhasil dihapus.');
                          }
                        }}
                        className="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus snapshot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-gray-50 border border-dashed border-gray-200 text-center space-y-2">
            <HardDrive className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-xs font-bold text-gray-600">Belum ada snapshot lokal yang disimpan</p>
            <p className="text-[11px] text-gray-400 max-w-sm mx-auto">
              Buat snapshot cepat sebelum Anda melakukan perubahan penting agar dapat dengan mudah kembali ke kondisi sebelumnya.
            </p>
          </div>
        )}
      </div>

      {/* Snapshot Confirm Modal with Captcha */}
      {confirmSnapshot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-gray-900">Konfirmasi Pemulihan Snapshot</h4>
                  <p className="text-[11px] text-gray-500">{confirmSnapshot.label}</p>
                </div>
              </div>
              <button
                onClick={() => setConfirmSnapshot(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Memulihkan snapshot ini akan menimpa data portal saat ini dengan data yang tersimpan pada <strong>{new Date(confirmSnapshot.timestamp).toLocaleString('id-ID')}</strong>.
            </p>

            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-bold text-gray-700 block">
                Selesaikan Verifikasi Captcha:
              </label>
              <CaptchaBox
                onValidate={(valid) => setSnapshotCaptchaValid(valid)}
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSnapshot(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!snapshotCaptchaValid}
                onClick={handleRestoreSnapshot}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-xs transition-all ${
                  snapshotCaptchaValid
                    ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Pulihkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= GOOGLE DRIVE SETTINGS MODAL ================= */}
      {showGdriveConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-blue-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-base text-gray-900">
                    Pengaturan Otomatisasi Google Drive
                  </h4>
                  <p className="text-xs text-gray-500">
                    Target Akun: <strong className="text-blue-700">dppwalubi@gmail.com</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGdriveConfigModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGdriveConfig} className="space-y-4 text-xs">
              {/* Toggle Enable */}
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-gray-900 block">Status Pencadangan Otomatis</span>
                  <span className="text-[11px] text-gray-500">
                    Secara berkala mencadangkan seluruh data portal ke Google Drive
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gdriveEnabled}
                    onChange={(e) => setGdriveEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Target Email (Readonly) */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Akun Google Drive Tujuan:</label>
                <input
                  type="email"
                  value="dppwalubi@gmail.com"
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-700 font-semibold cursor-not-allowed"
                />
                <span className="text-[10px] text-gray-400">
                  Akun resmi terpusat DPP WALUBI untuk seluruh arsip organisasi.
                </span>
              </div>

              {/* Folder Name */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Nama Folder Vault di Google Drive:</label>
                <input
                  type="text"
                  value={gdriveFolder}
                  onChange={(e) => setGdriveFolder(e.target.value)}
                  placeholder="DPP WALUBI Portal Backup Vault"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Schedule */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700 block">Frekuensi Jadwal Pencadangan Otomatis:</label>
                <select
                  value={gdriveSchedule}
                  onChange={(e) => setGdriveSchedule(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
                >
                  <option value="daily">⚡ Otomatis Harian (Setiap 00:00 WIB & Server Boot) - Direkomendasikan</option>
                  <option value="weekly">📅 Otomatis Mingguan (Setiap Hari Minggu)</option>
                  <option value="manual">👤 Manual Saja (Hanya saat tombol sinkron ditekan)</option>
                </select>
              </div>

              {/* Webhook URL (Optional for zero-setup GDrive Apps Script) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700 block">URL Webhook Google Apps Script (Opsional):</label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGdriveConfigModal(false);
                      setShowScriptModal(true);
                    }}
                    className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    Lihat Cara Pasang
                  </button>
                </div>
                <input
                  type="url"
                  value={gdriveWebhookUrl}
                  onChange={(e) => setGdriveWebhookUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-900 font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[10px] text-gray-500">
                  Memungkinkan pengunggahan berkas cadangan langsung ke Google Drive dppwalubi@gmail.com secara otomatis tanpa batas kuota.
                </span>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowGdriveConfigModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingGdriveConfig}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {savingGdriveConfig ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>{savingGdriveConfig ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= GOOGLE APPS SCRIPT HELPER MODAL ================= */}
      {showScriptModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-blue-200 text-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-gray-900">
                    Panduan Script Otomatisasi Google Drive dppwalubi@gmail.com
                  </h4>
                  <p className="text-[11px] text-gray-500">
                    Metode resmi tanpa biaya untuk menerima cadangan otomatis ke Google Drive
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowScriptModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-gray-600">
              <ol className="list-decimal pl-4 space-y-1.5 font-medium">
                <li>Buka <a href="https://script.google.com" target="_blank" rel="noreferrer" className="text-blue-600 font-bold underline inline-flex items-center gap-0.5">Google Apps Script <ExternalLink className="w-3 h-3" /></a> menggunakan akun <strong>dppwalubi@gmail.com</strong>.</li>
                <li>Klik tombol <strong>"New project"</strong> dan beri nama <code>DPP WALUBI Drive Backup Receiver</code>.</li>
                <li>Salin kode di bawah ini dan tempelkan menggantikan seluruh isi berkas <code>Code.gs</code>:</li>
              </ol>

              {/* Code Box */}
              <div className="relative">
                <pre className="p-3.5 rounded-2xl bg-slate-900 text-slate-200 font-mono text-[11px] max-h-56 overflow-y-auto leading-relaxed">
                  {scriptTemplate}
                </pre>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="absolute right-3 top-3 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedScript ? 'Tersalin!' : 'Salin Kode'}</span>
                </button>
              </div>

              <ol start="4" className="list-decimal pl-4 space-y-1.5 font-medium">
                <li>Klik tombol <strong>Deploy ▾</strong> → <strong>New deployment</strong>.</li>
                <li>Pilih jenis <strong>Web app</strong>, atur <em>Execute as:</em> <strong>Me (dppwalubi@gmail.com)</strong>, dan <em>Who has access:</em> <strong>Anyone</strong>.</li>
                <li>Klik <strong>Deploy</strong>, lalu salin URL Web app yang dihasilkan dan tempelkan ke kolom <strong>URL Webhook Google Apps Script</strong> di menu Pengaturan.</li>
              </ol>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
