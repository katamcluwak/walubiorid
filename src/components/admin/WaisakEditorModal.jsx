import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Sparkles,
  Calendar,
  Video,
  BookOpen,
  CheckCircle2,
  Plus,
  Trash2,
  AlertCircle,
  Edit3,
  RotateCcw,
  Flame,
  Radio,
  Compass,
  FileText,
  FileSpreadsheet,
  Upload,
  Download,
  Paperclip,
  ExternalLink
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { uploadFile } from '../../utils/fileUploadHelper';
import CaptchaBox from '../common/CaptchaBox';

export default function WaisakEditorModal({
  isOpen,
  onClose,
  initialTab = 'prosesi',
  onSuccess
}) {
  const {
    waisakContent,
    updateWaisakContent,
    addWaisakProcession,
    updateWaisakProcession,
    deleteWaisakProcession,
    resetWaisakContent
  } = useAdmin();

  const [activeTab, setActiveTab] = useState(initialTab);

  // Form States
  const [generalTitle, setGeneralTitle] = useState('');
  const [generalSubtitle, setGeneralSubtitle] = useState('');

  // 3 Tab Titles (Editable by Admin)
  const [tabTitles, setTabTitles] = useState({
    prosesi: 'Rundown Acara',
    streaming: 'Live Streaming',
    tema: 'Tema & Makna Waisak'
  });

  // Live Stream
  const [liveYoutubeId, setLiveYoutubeId] = useState('');
  const [liveTitle, setLiveTitle] = useState('');
  const [liveSubtitle, setLiveSubtitle] = useState('');

  // Theme
  const [themeTitle, setThemeTitle] = useState('');
  const [themeSub, setThemeSub] = useState('');
  const [themeMeaning, setThemeMeaning] = useState('');

  // Processions list
  const [processions, setProcessions] = useState([]);

  // Guidelines list
  const [guidelines, setGuidelines] = useState([]);

  // Documents list (PDF & Excel)
  const [documents, setDocuments] = useState([]);
  const [isAddingDocUrl, setIsAddingDocUrl] = useState(false);
  const [newDocUrl, setNewDocUrl] = useState('');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocType, setNewDocType] = useState('pdf');
  const [newDocDesc, setNewDocDesc] = useState('');
  const [uploadError, setUploadError] = useState('');
  const docInputRef = useRef(null);

  // Custom Sub-Menu Tabs (Dynamic: with title, text content, and uploaded PDF/XLS documents)
  const [customTabs, setCustomTabs] = useState([]);
  const customTabDocInputRef = useRef(null);
  const [activeCustomDocTabId, setActiveCustomDocTabId] = useState(null);
  const [isAddingCustomCloudDoc, setIsAddingCustomCloudDoc] = useState(false);
  const [newCustomCloudDoc, setNewCustomCloudDoc] = useState({
    title: '',
    type: 'pdf',
    url: '',
    description: ''
  });
  const [customDocError, setCustomDocError] = useState('');

  // Security Captcha (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  // Scroll lock and Escape key handling
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setActiveTab(initialTab || 'prosesi');
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (waisakContent) {
      setGeneralTitle(waisakContent.title || 'Tri Suci Waisak Nasional 2568 BE / 2026');
      setGeneralSubtitle(waisakContent.subtitle || '');

      setTabTitles({
        prosesi: waisakContent.tabTitles?.prosesi || 'Rundown Acara',
        streaming: waisakContent.tabTitles?.streaming || 'Live Streaming',
        tema: waisakContent.tabTitles?.tema || 'Tema & Makna Waisak'
      });

      setLiveYoutubeId(waisakContent.liveStream?.youtubeId || 'Hy-5ZIqyXOA');
      setLiveTitle(waisakContent.liveStream?.title || '');
      setLiveSubtitle(waisakContent.liveStream?.subtitle || '');

      setThemeTitle(waisakContent.theme?.title || '');
      setThemeSub(waisakContent.theme?.subTheme || '');
      setThemeMeaning(waisakContent.theme?.meaning || '');

      setProcessions(Array.isArray(waisakContent.processions) ? [...waisakContent.processions] : []);
      setGuidelines(Array.isArray(waisakContent.guidelines) ? [...waisakContent.guidelines] : []);
      setDocuments(Array.isArray(waisakContent.documents) ? [...waisakContent.documents] : []);
      const rawCustom = Array.isArray(waisakContent.customTabs)
        ? waisakContent.customTabs
        : [];
      setCustomTabs(
        rawCustom.filter(
          (ct) =>
            ct.id !== 'tab-karya-bakti' &&
            ct.id !== 'tab-lampion' &&
            ct.title !== 'Karya Bakti' &&
            ct.title !== 'Festival Lampion'
        )
      );
    }
    setIsCaptchaValid(true);
    setCaptchaError('');
  }, [waisakContent, isOpen]);

  // Document Handlers (PDF & Excel)
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    let detectedType = '';
    if (lowerName.endsWith('.pdf')) {
      detectedType = 'pdf';
    } else if (
      lowerName.endsWith('.xlsx') ||
      lowerName.endsWith('.xls') ||
      lowerName.endsWith('.csv')
    ) {
      detectedType = 'excel';
    } else {
      setUploadError('Format tidak didukung. Harap pilih berkas PDF (.pdf) atau Excel (.xlsx, .xls, .csv).');
      if (docInputRef.current) docInputRef.current.value = '';
      return;
    }

    try {
      const uploadResult = await uploadFile(file, 'pdf');
      const newDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name,
        fileName: uploadResult.fileName || file.name,
        fileType: detectedType,
        fileSize: uploadResult.fileSize || 'Dokumen PDF',
        uploadedAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }),
        url: uploadResult.url,
        description: `Berkas resmi ${detectedType === 'pdf' ? 'PDF' : 'Excel Spreadsheet'} rundown Waisak Nasional.`
      };

      setDocuments((prev) => [newDoc, ...prev]);
      setUploadError('');
    } catch (err) {
      console.error(err);
      setUploadError('Gagal mengunggah berkas dokumen: ' + err.message);
    } finally {
      if (docInputRef.current) docInputRef.current.value = '';
    }
  };

  const handleAddCloudDoc = (e) => {
    e.preventDefault();
    if (!newDocUrl.trim()) {
      setUploadError('Tautan URL dokumen tidak boleh kosong.');
      return;
    }
    const title = newDocTitle.trim() || (newDocType === 'pdf' ? 'Dokumen Rundown Resmi.pdf' : 'Jadwal Rundown Resmi.xlsx');
    const newDoc = {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title,
      fileName: title.includes('.') ? title : `${title}.${newDocType === 'pdf' ? 'pdf' : 'xlsx'}`,
      fileType: newDocType,
      fileSize: 'Tautan Cloud / Web',
      uploadedAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }),
      url: newDocUrl.trim(),
      description: newDocDesc.trim() || `Tautan dokumen resmi ${newDocType === 'pdf' ? 'PDF' : 'Excel'} rundown Waisak Nasional.`
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setIsAddingDocUrl(false);
    setNewDocUrl('');
    setNewDocTitle('');
    setNewDocDesc('');
    setUploadError('');
  };

  const handleDeleteDoc = (index) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateDoc = (index, field, val) => {
    setDocuments((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  // Custom Tabs Handlers (Title, Content Text, Upload PDF/XLS)
  const handleAddNewCustomTab = () => {
    const newId = `tab-custom-${Date.now()}`;
    const newTab = {
      id: newId,
      title: `Sub-Menu ${customTabs.length + 1}`,
      contentTitle: `Judul Materi Sub-Menu ${customTabs.length + 1}`,
      subtitle: 'Ringkasan singkat sub-menu...',
      content: 'Tuliskan uraian materi, informasi kegiatan, tata cara, atau pedoman pelaksanaan di sini...',
      documents: []
    };
    setCustomTabs((prev) => [...prev, newTab]);
    setActiveTab(newId);
  };

  const handleUpdateCustomTab = (tabId, field, value) => {
    setCustomTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, [field]: value } : t))
    );
  };

  const handleDeleteCustomTab = (tabId) => {
    if (window.confirm('Hapus sub-menu / judul tab ini beserta seluruh materi dan berkasnya?')) {
      setCustomTabs((prev) => prev.filter((t) => t.id !== tabId));
      setActiveTab('judulTab');
    }
  };

  const handleCustomTabFileUpload = async (tabId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    let detectedType = '';
    if (lowerName.endsWith('.pdf')) {
      detectedType = 'pdf';
    } else if (
      lowerName.endsWith('.xlsx') ||
      lowerName.endsWith('.xls') ||
      lowerName.endsWith('.csv')
    ) {
      detectedType = 'excel';
    } else {
      setCustomDocError('Format tidak didukung. Harap pilih berkas PDF (.pdf) atau Excel (.xlsx, .xls, .csv).');
      if (customTabDocInputRef.current) customTabDocInputRef.current.value = '';
      return;
    }

    try {
      const uploadResult = await uploadFile(file, 'pdf');
      const newDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name,
        fileName: uploadResult.fileName || file.name,
        fileType: detectedType,
        fileSize: uploadResult.fileSize || 'Dokumen PDF',
        uploadedAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }),
        url: uploadResult.url,
        description: `Berkas resmi ${detectedType === 'pdf' ? 'PDF' : 'Excel Spreadsheet'} sub-menu Waisak.`
      };

      setCustomTabs((prev) =>
        prev.map((t) =>
          t.id === tabId
            ? { ...t, documents: [newDoc, ...(t.documents || [])] }
            : t
        )
      );
      setCustomDocError('');
    } catch (err) {
      console.error(err);
      setCustomDocError('Gagal mengunggah berkas dokumen: ' + err.message);
    } finally {
      if (customTabDocInputRef.current) customTabDocInputRef.current.value = '';
    }
  };

  const handleCustomTabAddCloudDoc = (tabId, e) => {
    e.preventDefault();
    if (!newCustomCloudDoc.url.trim()) {
      setCustomDocError('Tautan URL dokumen tidak boleh kosong.');
      return;
    }
    const title =
      newCustomCloudDoc.title.trim() ||
      (newCustomCloudDoc.type === 'pdf'
        ? 'Dokumen Resmi.pdf'
        : 'Lembar Dokumen.xlsx');
    const newDoc = {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title,
      fileName: title.includes('.')
        ? title
        : `${title}.${newCustomCloudDoc.type === 'pdf' ? 'pdf' : 'xlsx'}`,
      fileType: newCustomCloudDoc.type,
      fileSize: 'Tautan Cloud / Web',
      uploadedAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }),
      url: newCustomCloudDoc.url.trim(),
      description:
        newCustomCloudDoc.description.trim() ||
        `Tautan berkas resmi ${newCustomCloudDoc.type === 'pdf' ? 'PDF' : 'Excel'}.`
    };

    setCustomTabs((prev) =>
      prev.map((t) =>
        t.id === tabId
          ? { ...t, documents: [newDoc, ...(t.documents || [])] }
          : t
      )
    );
    setIsAddingCustomCloudDoc(false);
    setNewCustomCloudDoc({ title: '', type: 'pdf', url: '', description: '' });
    setCustomDocError('');
  };

  const handleCustomTabDeleteDoc = (tabId, docIndex) => {
    setCustomTabs((prev) =>
      prev.map((t) =>
        t.id === tabId
          ? {
              ...t,
              documents: (t.documents || []).filter((_, idx) => idx !== docIndex)
            }
          : t
      )
    );
  };

  const handleCustomTabUpdateDoc = (tabId, docIndex, field, val) => {
    setCustomTabs((prev) =>
      prev.map((t) => {
        if (t.id === tabId) {
          const docs = [...(t.documents || [])];
          docs[docIndex] = { ...docs[docIndex], [field]: val };
          return { ...t, documents: docs };
        }
        return t;
      })
    );
  };

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();

    const payload = {
      title: generalTitle.trim(),
      subtitle: generalSubtitle.trim(),
      tabTitles: {
        prosesi: tabTitles.prosesi.trim() || 'Rundown Acara',
        streaming: tabTitles.streaming.trim() || 'Live Streaming',
        tema: tabTitles.tema.trim() || 'Tema & Makna Waisak'
      },
      liveStream: {
        youtubeId: liveYoutubeId.trim(),
        title: liveTitle.trim(),
        subtitle: liveSubtitle.trim()
      },
      theme: {
        title: themeTitle.trim(),
        subTheme: themeSub.trim(),
        meaning: themeMeaning.trim()
      },
      processions,
      guidelines,
      documents,
      customTabs
    };

    updateWaisakContent(payload);
    if (onSuccess) onSuccess('Materi, berkas dokumen, dan judul sub-menu Waisak berhasil diperbarui!');
    onClose();
  };

  const handleResetTabTitles = () => {
    setTabTitles({
      prosesi: 'Rundown Acara',
      streaming: 'Live Streaming',
      tema: 'Tema & Makna Waisak'
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#991b1b] to-[#7f1d1d] text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-300 fill-current" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>Pengaturan Materi & Judul Sub-Menu Waisak</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold">
                  Admin
                </span>
              </h3>
              <p className="text-[11px] text-red-200">
                Kelola judul tab, rangkaian prosesi, live streaming, tema resmi, dan panduan umat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs inside modal */}
        <div className="bg-gray-100 p-2 border-b border-gray-200 flex items-center justify-between gap-1.5 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { id: 'tema', label: tabTitles.tema || 'Tema & Makna Waisak' },
              { id: 'prosesi', label: tabTitles.prosesi || 'Rundown Acara' },
              { id: 'streaming', label: tabTitles.streaming || 'Live Streaming' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                type="button"
                className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}

            {/* Custom Added Tabs */}
            {customTabs.map((ct) => (
              <button
                key={ct.id}
                onClick={() => setActiveTab(ct.id)}
                type="button"
                className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === ct.id
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
                }`}
              >
                <span>{ct.title || 'Sub-Menu Baru'}</span>
                {Array.isArray(ct.documents) && ct.documents.length > 0 && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                      activeTab === ct.id
                        ? 'bg-white/20 text-white'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {ct.documents.length}
                  </span>
                )}
              </button>
            ))}

            {/* Quick Button to Add New Custom Tab */}
            <button
              type="button"
              onClick={handleAddNewCustomTab}
              className="px-2.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
              title="Tambah Judul Tab / Sub-Menu Baru"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Tambah Judul</span>
            </button>
          </div>

          {/* Tab Button to Edit the Tab Titles */}
          <button
            type="button"
            onClick={() => setActiveTab('judulTab')}
            className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border shadow-2xs ${
              activeTab === 'judulTab'
                ? 'bg-amber-500 text-slate-950 border-amber-600'
                : 'bg-amber-100/80 hover:bg-amber-200 text-amber-950 border-amber-300'
            }`}
            title="Kustomisasi & tambah judul tab sub-menu"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-800" />
            <span>Kelola Judul Tab</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5 text-xs text-gray-700">
          
          {/* TAB KHUSUS: EDIT JUDUL TAB / SUB-MENU WAISAK */}
          {activeTab === 'judulTab' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              
              <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-amber-700" />
                    <h4 className="font-extrabold text-sm text-amber-950">
                      Pratinjau Live 4 Judul Tab Sub-Menu
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetTabTitles}
                    className="text-[11px] font-bold text-amber-800 hover:text-red-700 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset ke Judul Standar</span>
                  </button>
                </div>

                {/* Visual Live Preview of the buttons */}
                <div className="p-3 bg-white/90 backdrop-blur-xs rounded-xl border border-amber-200/80 shadow-inner flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-red-600 text-white shadow-xs">
                    {tabTitles.tema || 'Tema & Makna Waisak'}
                  </span>
                  <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 border border-gray-200">
                    {tabTitles.prosesi || 'Rundown Acara'}
                  </span>
                  <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 border border-gray-200">
                    {tabTitles.streaming || 'Live Streaming'}
                  </span>
                  {customTabs.map((ct) => (
                    <span
                      key={ct.id}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 flex items-center gap-1 shadow-2xs"
                    >
                      <span>{ct.title || 'Tab Kustom'}</span>
                      {Array.isArray(ct.documents) && ct.documents.length > 0 && (
                        <span className="text-[9px] px-1 py-0.2 rounded-full bg-amber-200 text-amber-950 font-black">
                          {ct.documents.length} doc
                        </span>
                      )}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  Ubah teks pada judul standar di bawah atau kelola sub-menu kustom. Judul tab navigasi di halaman Waisak akan langsung berganti sesuai nama yang Anda inginkan.
                </p>
              </div>

              {/* Form Inputs for the Tab Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 focus-within:bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
                  <label className="block font-black text-gray-900 uppercase tracking-wider text-[11px] flex items-center justify-between">
                    <span>Judul Tab 1 (Rundown Acara)</span>
                    <span className="text-[10px] font-mono text-gray-400">Tab #1</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={tabTitles.prosesi}
                    onChange={(e) => setTabTitles({ ...tabTitles, prosesi: e.target.value })}
                    placeholder="Contoh: Rundown Acara"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-900"
                  />
                  <p className="text-[10px] text-gray-500">
                    Menampilkan berkas PDF Rundown Acara resmi yang ditampilkan langsung di halaman.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 focus-within:bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
                  <label className="block font-black text-gray-900 uppercase tracking-wider text-[11px] flex items-center justify-between">
                    <span>Judul Tab 2 (Live Streaming)</span>
                    <span className="text-[10px] font-mono text-gray-400">Tab #2</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={tabTitles.streaming}
                    onChange={(e) => setTabTitles({ ...tabTitles, streaming: e.target.value })}
                    placeholder="Contoh: Live Streaming"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-900"
                  />
                  <p className="text-[10px] text-gray-500">
                    Menampilkan siaran langsung YouTube detik-detik Waisak Nasional.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 focus-within:bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
                  <label className="block font-black text-gray-900 uppercase tracking-wider text-[11px] flex items-center justify-between">
                    <span>Judul Tab 3 (Tema & Makna)</span>
                    <span className="text-[10px] font-mono text-gray-400">Tab #3</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={tabTitles.tema}
                    onChange={(e) => setTabTitles({ ...tabTitles, tema: e.target.value })}
                    placeholder="Contoh: Tema & Makna Waisak"
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-bold text-xs text-gray-900"
                  />
                  <p className="text-[10px] text-gray-500">
                    Menampilkan tema utama, sub-tema, dan pesan Tri Suci Waisak.
                  </p>
                </div>

              </div>

              {/* SEKSI TAMBAH JUDUL TAB / SUB-MENU KUSTOM DENGAN MATERI TEKS & DOKUMEN PDF/XLS */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-red-50/70 via-amber-50/50 to-slate-50 rounded-2xl border-2 border-red-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-red-200/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-gray-900 flex items-center gap-2">
                        <span>Sub-Menu / Tab Tambahan Waisak</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold border border-red-200">
                          {customTabs.length} Judul
                        </span>
                      </h4>
                      <p className="text-[11px] text-gray-600">
                        Tambahkan sub-menu baru dengan materi teks lengkap serta fasilitas upload dokumen PDF & Excel.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddNewCustomTab}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Tambah Judul Tab Baru</span>
                  </button>
                </div>

                {customTabs.length === 0 ? (
                  <div className="py-6 text-center border-2 border-dashed border-gray-200 rounded-xl bg-white/60">
                    <p className="text-xs font-bold text-gray-500">Belum ada sub-menu tambahan.</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Klik "+ Tambah Judul Tab Baru" di atas untuk membuat tab seperti "Karya Bakti", "Festival Lampion", dll.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customTabs.map((ct, idx) => (
                      <div
                        key={ct.id || idx}
                        className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs hover:border-red-300 transition-all space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-100">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                              Tab #{idx + 5}
                            </span>
                            <input
                              type="text"
                              value={ct.title}
                              onChange={(e) => handleUpdateCustomTab(ct.id, 'title', e.target.value)}
                              placeholder="Nama Judul Tab..."
                              className="font-black text-xs text-gray-900 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-200 focus:bg-white flex-1"
                            />
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setActiveTab(ct.id)}
                              className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Buka & Edit Materi Tab Ini →</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomTab(ct.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Tab Ini"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Topik Materi:</span>
                            <p className="font-semibold text-gray-800 truncate">
                              {ct.contentTitle || ct.title || 'Belum diisi'}
                            </p>
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Berkas Dokumen:</span>
                            <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                              <Paperclip className="w-3.5 h-3.5 text-red-600" />
                              <span>{Array.isArray(ct.documents) ? ct.documents.length : 0} Dokumen Terlampir (PDF/XLS)</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 1: PROSESI */}
          {activeTab === 'prosesi' && (
            <div className="space-y-4">
              <div className="p-3 bg-red-50/60 rounded-xl border border-red-200 flex items-center justify-between gap-3">
                <span className="font-bold text-red-900 text-xs">
                  Nama Tab Ini: <strong>"{tabTitles.prosesi}"</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('judulTab')}
                  className="text-[11px] font-extrabold text-red-600 hover:text-red-800 underline cursor-pointer"
                >
                  Ubah Judul Tab Ini →
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Judul Utama Perayaan
                </label>
                <input
                  type="text"
                  value={generalTitle}
                  onChange={(e) => setGeneralTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Sub-Judul / Lokasi
                </label>
                <input
                  type="text"
                  value={generalSubtitle}
                  onChange={(e) => setGeneralSubtitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                />
              </div>

              {/* FASILITAS UPLOAD & KELOLA DOKUMEN RUNDOWN (PDF & EXCEL) */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-amber-50/60 via-red-50/30 to-white rounded-2xl border-2 border-amber-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Paperclip className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-gray-900 flex items-center gap-2">
                        <span>Fasilitas Dokumen Rundown (PDF & XLS/XLSX)</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold border border-red-200">
                          {documents.length} Dokumen
                        </span>
                      </h4>
                      <p className="text-[11px] text-gray-600">
                        Unggah berkas PDF atau lembar sebar Excel agar dapat diunduh publik di halaman Rundown Waisak.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      ref={docInputRef}
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                      className="hidden"
                      onChange={handleFileSelected}
                    />
                    <button
                      type="button"
                      onClick={() => docInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah PDF / Excel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAddingDocUrl(!isAddingDocUrl)}
                      className="px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      <span>+ Tautan Cloud</span>
                    </button>
                  </div>
                </div>

                {uploadError && (
                  <div className="p-3 bg-red-100/90 border border-red-300 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Form Input Cloud URL */}
                {isAddingDocUrl && (
                  <div className="p-4 bg-white rounded-xl border border-blue-200 shadow-xs space-y-3 animate-in fade-in">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <span className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                        <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                        Tambah Dokumen dari Tautan Cloud (Google Drive / OneDrive / URL Web)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAddingDocUrl(false)}
                        className="text-gray-400 hover:text-gray-600 text-xs font-bold"
                      >
                        ✕ Batal
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[10px] font-bold uppercase text-gray-600">Judul / Nama Dokumen</label>
                        <input
                          type="text"
                          value={newDocTitle}
                          onChange={(e) => setNewDocTitle(e.target.value)}
                          placeholder="Contoh: Rundown Acara Waisak 2026.pdf"
                          className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-gray-600">Format Dokumen</label>
                        <select
                          value={newDocType}
                          onChange={(e) => setNewDocType(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-800"
                        >
                          <option value="pdf">PDF (.pdf)</option>
                          <option value="excel">Excel (.xlsx / .xls)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-gray-600">URL / Tautan Unduhan Berkas</label>
                      <input
                        type="url"
                        value={newDocUrl}
                        onChange={(e) => setNewDocUrl(e.target.value)}
                        placeholder="https://drive.google.com/... atau https://..."
                        className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-gray-600">Keterangan Singkat (Opsional)</label>
                      <input
                        type="text"
                        value={newDocDesc}
                        onChange={(e) => setNewDocDesc(e.target.value)}
                        placeholder="Contoh: Jadwal detail prosesi dan kirab agung."
                        className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleAddCloudDoc}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambahkan Dokumen Cloud</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* List Dokumen Terunggah */}
                {documents.length === 0 ? (
                  <div className="py-6 text-center border-2 border-dashed border-gray-200 rounded-xl bg-white/60">
                    <Paperclip className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-gray-500">Belum ada dokumen rundown yang diunggah.</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Klik "Unggah PDF / Excel" di atas untuk menambahkan berkas rundown.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {documents.map((doc, idx) => {
                      const isPdf = doc.fileType === 'pdf' || (doc.fileName && doc.fileName.toLowerCase().endsWith('.pdf'));
                      return (
                        <div
                          key={doc.id || idx}
                          className={`p-3.5 rounded-xl border bg-white shadow-xs transition-all space-y-2 ${
                            isPdf ? 'border-red-200 hover:border-red-300' : 'border-emerald-200 hover:border-emerald-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  isPdf ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {isPdf ? (
                                  <FileText className="w-4 h-4" />
                                ) : (
                                  <FileSpreadsheet className="w-4 h-4" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <input
                                  type="text"
                                  value={doc.title}
                                  onChange={(e) => handleUpdateDoc(idx, 'title', e.target.value)}
                                  placeholder="Nama / Judul Dokumen..."
                                  className="w-full font-bold text-xs text-gray-900 bg-gray-50 px-2 py-1 rounded border border-gray-200 focus:bg-white"
                                />
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-gray-500">
                                  <span
                                    className={`px-1.5 py-0.5 rounded font-black uppercase text-[9px] ${
                                      isPdf
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}
                                  >
                                    {isPdf ? 'PDF' : 'EXCEL'}
                                  </span>
                                  {doc.fileSize && <span>• Ukuran: {doc.fileSize}</span>}
                                  {doc.uploadedAt && <span>• Diunggah: {doc.uploadedAt}</span>}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {doc.url && (
                                <a
                                  href={doc.url}
                                  download={doc.fileName || doc.title}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 text-gray-500 hover:text-red-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                  title="Pratinjau / Unduh Berkas"
                                >
                                  <Download className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc(idx)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Dokumen"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="pt-1">
                            <input
                              type="text"
                              value={doc.description || ''}
                              onChange={(e) => handleUpdateDoc(idx, 'description', e.target.value)}
                              placeholder="Keterangan singkat dokumen untuk pengunjung..."
                              className="w-full text-[11px] text-gray-600 bg-gray-50/70 px-2.5 py-1 rounded border border-gray-200 focus:bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                  Daftar Hari Prosesi Candi Borobudur ({processions.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newP = {
                      id: `proc-${Date.now()}`,
                      dayLabel: `Hari ke-${processions.length + 1} : Kegiatan Baru`,
                      venue: 'Candi Borobudur',
                      title: 'Nama Prosesi Kegiatan',
                      description: 'Uraian pelaksanaan kegiatan prosesi...',
                      isPeak: false
                    };
                    setProcessions([...processions, newP]);
                  }}
                  className="px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Prosesi</span>
                </button>
              </div>

              <div className="space-y-3">
                {processions.map((p, idx) => (
                  <div key={p.id || idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={p.dayLabel}
                        onChange={(e) => {
                          const copy = [...processions];
                          copy[idx].dayLabel = e.target.value;
                          setProcessions(copy);
                        }}
                        placeholder="Contoh: Hari ke-1 : Pengambilan Api Abadi"
                        className="font-bold text-red-600 bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs flex-1"
                      />
                      <input
                        type="text"
                        value={p.venue}
                        onChange={(e) => {
                          const copy = [...processions];
                          copy[idx].venue = e.target.value;
                          setProcessions(copy);
                        }}
                        placeholder="Lokasi Candi..."
                        className="font-semibold text-gray-700 bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs w-44"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const copy = processions.filter((_, i) => i !== idx);
                          setProcessions(copy);
                        }}
                        className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) => {
                        const copy = [...processions];
                        copy[idx].title = e.target.value;
                        setProcessions(copy);
                      }}
                      placeholder="Nama Prosesi / Ritual..."
                      className="font-bold text-gray-900 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs w-full"
                    />

                    <textarea
                      rows="2"
                      value={p.description}
                      onChange={(e) => {
                        const copy = [...processions];
                        copy[idx].description = e.target.value;
                        setProcessions(copy);
                      }}
                      placeholder="Penjelasan detail jalannya acara..."
                      className="w-full bg-white p-2 rounded-lg border border-gray-200 text-xs leading-relaxed"
                    />

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700 text-[11px] pt-1">
                      <input
                        type="checkbox"
                        checked={Boolean(p.isPeak)}
                        onChange={(e) => {
                          const copy = [...processions];
                          copy[idx].isPeak = e.target.checked;
                          setProcessions(copy);
                        }}
                        className="rounded text-red-600"
                      />
                      <span>Tandai sebagai Acara Puncak (Highlight / Detik-Detik Waisak)</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: LIVE STREAMING */}
          {activeTab === 'streaming' && (
            <div className="space-y-4">
              <div className="p-3 bg-red-50/60 rounded-xl border border-red-200 flex items-center justify-between gap-3">
                <span className="font-bold text-red-900 text-xs">
                  Nama Tab Ini: <strong>"{tabTitles.streaming}"</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('judulTab')}
                  className="text-[11px] font-extrabold text-red-600 hover:text-red-800 underline cursor-pointer"
                >
                  Ubah Judul Tab Ini →
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  YouTube Video ID / URL Live Streaming
                </label>
                <input
                  type="text"
                  value={liveYoutubeId}
                  onChange={(e) => setLiveYoutubeId(e.target.value)}
                  placeholder="Contoh: Hy-5ZIqyXOA"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs"
                />
              </div>

              {liveYoutubeId && (
                <div className="aspect-16/9 rounded-2xl overflow-hidden bg-black shadow-md">
                  <iframe
                    src={`https://www.youtube.com/embed/${
                      liveYoutubeId.includes('v=')
                        ? liveYoutubeId.split('v=')[1].split('&')[0]
                        : liveYoutubeId
                    }?rel=0`}
                    title="Preview Live Streaming"
                    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                    className="w-full h-full border-0"
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Judul Siaran Langsung
                </label>
                <input
                  type="text"
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Deskripsi / Keterangan Penyiaran
                </label>
                <textarea
                  rows="3"
                  value={liveSubtitle}
                  onChange={(e) => setLiveSubtitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 3: TEMA & MAKNA WAISAK */}
          {activeTab === 'tema' && (
            <div className="space-y-4">
              <div className="p-3 bg-red-50/60 rounded-xl border border-red-200 flex items-center justify-between gap-3">
                <span className="font-bold text-red-900 text-xs">
                  Nama Tab Ini: <strong>"{tabTitles.tema}"</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('judulTab')}
                  className="text-[11px] font-extrabold text-red-600 hover:text-red-800 underline cursor-pointer"
                >
                  Ubah Judul Tab Ini →
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Tema Utama Tri Suci Waisak Nasional
                </label>
                <textarea
                  rows="3"
                  value={themeTitle}
                  onChange={(e) => setThemeTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Sub-Tema
                </label>
                <textarea
                  rows="2"
                  value={themeSub}
                  onChange={(e) => setThemeSub(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Makna & Intisari Tri Suci Waisak
                </label>
                <textarea
                  rows="5"
                  value={themeMeaning}
                  onChange={(e) => setThemeMeaning(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB DINAMIS: MATERI TEKS & BERKAS DOKUMEN (PDF & XLS) */}
          {(() => {
            const currentCustomTab = customTabs.find((t) => t.id === activeTab);
            if (!currentCustomTab) return null;

            return (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="p-4 bg-gradient-to-r from-red-50 to-amber-50 rounded-2xl border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-black text-[10px] uppercase">
                        Sub-Menu Kustom
                      </span>
                      <h4 className="font-black text-sm text-gray-900">
                        {currentCustomTab.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      Kelola judul navigasi, uraian teks materi, dan berkas dokumen PDF/Excel untuk sub-menu ini.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('judulTab')}
                      className="px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1 cursor-pointer"
                    >
                      <span>← Kelola Judul Tab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomTab(currentCustomTab.id)}
                      className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Tab</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Nama Judul Tab Navigasi *
                    </label>
                    <input
                      type="text"
                      required
                      value={currentCustomTab.title}
                      onChange={(e) => handleUpdateCustomTab(currentCustomTab.id, 'title', e.target.value)}
                      placeholder="Contoh: Karya Bakti, Festival Lampion, dll."
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs text-gray-900 focus:bg-white"
                    />
                    <p className="text-[10px] text-gray-500">
                      Nama yang tampil di baris tombol navigasi tab.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Judul Materi / Topik Utama
                    </label>
                    <input
                      type="text"
                      value={currentCustomTab.contentTitle || ''}
                      onChange={(e) => handleUpdateCustomTab(currentCustomTab.id, 'contentTitle', e.target.value)}
                      placeholder="Contoh: Kegiatan Karya Bakti Waisak Nasional"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-xs text-gray-900 focus:bg-white"
                    />
                    <p className="text-[10px] text-gray-500">
                      Judul tajuk yang tampil di dalam halaman saat tab dibuka.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Sub-Judul / Ringkasan Singkat
                  </label>
                  <input
                    type="text"
                    value={currentCustomTab.subtitle || ''}
                    onChange={(e) => handleUpdateCustomTab(currentCustomTab.id, 'subtitle', e.target.value)}
                    placeholder="Contoh: Aksi peduli kebersihan dan ziarah Makam Pahlawan menyambut Waisak 2568 BE."
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Uraian Materi / Isi Teks Lengkap *
                  </label>
                  <textarea
                    rows="6"
                    value={currentCustomTab.content || ''}
                    onChange={(e) => handleUpdateCustomTab(currentCustomTab.id, 'content', e.target.value)}
                    placeholder="Tuliskan uraian materi, penjelasan lengkap, ketentuan, atau informasi kegiatan..."
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs leading-relaxed focus:bg-white text-gray-900"
                  />
                  <p className="text-[10px] text-gray-500">
                    Pisahkan paragraf dengan baris kosong (enter 2 kali) agar tertata rapi.
                  </p>
                </div>

                {/* FASILITAS UPLOAD & KELOLA BERKAS DOKUMEN (PDF & EXCEL) KHUSUS TAB INI */}
                <div className="p-4 sm:p-5 bg-gradient-to-br from-amber-50/60 via-red-50/30 to-white rounded-2xl border-2 border-amber-200 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <Paperclip className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-gray-900 flex items-center gap-2">
                          <span>Berkas Dokumen {currentCustomTab.title} (PDF & XLS/XLSX)</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold border border-red-200">
                            {Array.isArray(currentCustomTab.documents) ? currentCustomTab.documents.length : 0} Dokumen
                          </span>
                        </h4>
                        <p className="text-[11px] text-gray-600">
                          Unggah berkas PDF materi/panduan atau lembar sebar Excel khusus untuk tab ini.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        ref={customTabDocInputRef}
                        type="file"
                        accept=".pdf,.xlsx,.xls,.csv,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                        className="hidden"
                        onChange={(e) => handleCustomTabFileUpload(currentCustomTab.id, e)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCustomDocTabId(currentCustomTab.id);
                          customTabDocInputRef.current?.click();
                        }}
                        className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Unggah PDF / Excel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveCustomDocTabId(currentCustomTab.id);
                          setIsAddingCustomCloudDoc(!isAddingCustomCloudDoc);
                        }}
                        className="px-3 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                        <span>+ Tautan Cloud</span>
                      </button>
                    </div>
                  </div>

                  {customDocError && (
                    <div className="p-3 bg-red-100/90 border border-red-300 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{customDocError}</span>
                    </div>
                  )}

                  {/* Form Cloud URL */}
                  {isAddingCustomCloudDoc && activeCustomDocTabId === currentCustomTab.id && (
                    <div className="p-4 bg-white rounded-xl border border-blue-200 shadow-xs space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <span className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                          <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                          Tambah Dokumen Cloud untuk "{currentCustomTab.title}"
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsAddingCustomCloudDoc(false)}
                          className="text-gray-400 hover:text-gray-600 text-xs font-bold"
                        >
                          ✕ Batal
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="sm:col-span-2 space-y-1">
                          <label className="text-[10px] font-bold uppercase text-gray-600">Judul / Nama Dokumen</label>
                          <input
                            type="text"
                            value={newCustomCloudDoc.title}
                            onChange={(e) => setNewCustomCloudDoc({ ...newCustomCloudDoc, title: e.target.value })}
                            placeholder="Contoh: Dokumen Panduan.pdf"
                            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase text-gray-600">Format Dokumen</label>
                          <select
                            value={newCustomCloudDoc.type}
                            onChange={(e) => setNewCustomCloudDoc({ ...newCustomCloudDoc, type: e.target.value })}
                            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-800"
                          >
                            <option value="pdf">PDF (.pdf)</option>
                            <option value="excel">Excel (.xlsx / .xls)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-gray-600">URL / Tautan Berkas</label>
                        <input
                          type="url"
                          value={newCustomCloudDoc.url}
                          onChange={(e) => setNewCustomCloudDoc({ ...newCustomCloudDoc, url: e.target.value })}
                          placeholder="https://drive.google.com/... atau https://..."
                          className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-gray-600">Keterangan Singkat</label>
                        <input
                          type="text"
                          value={newCustomCloudDoc.description}
                          onChange={(e) => setNewCustomCloudDoc({ ...newCustomCloudDoc, description: e.target.value })}
                          placeholder="Contoh: Jadwal dan petunjuk teknis pelaksanaan."
                          className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                        />
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={(e) => handleCustomTabAddCloudDoc(currentCustomTab.id, e)}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambahkan Dokumen Cloud</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* List Dokumen Terunggah Custom Tab */}
                  {(!Array.isArray(currentCustomTab.documents) || currentCustomTab.documents.length === 0) ? (
                    <div className="py-6 text-center border-2 border-dashed border-gray-200 rounded-xl bg-white/60">
                      <Paperclip className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-gray-500">Belum ada dokumen yang diunggah untuk tab ini.</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Klik "Unggah PDF / Excel" di atas untuk menambahkan berkas.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {currentCustomTab.documents.map((doc, docIdx) => {
                        const isPdf = doc.fileType === 'pdf' || (doc.fileName && doc.fileName.toLowerCase().endsWith('.pdf'));
                        return (
                          <div
                            key={doc.id || docIdx}
                            className={`p-3.5 rounded-xl border bg-white shadow-xs transition-all space-y-2 ${
                              isPdf ? 'border-red-200 hover:border-red-300' : 'border-emerald-200 hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    isPdf ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {isPdf ? <FileText className="w-4 h-4" /> : <FileSpreadsheet className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <input
                                    type="text"
                                    value={doc.title}
                                    onChange={(e) => handleCustomTabUpdateDoc(currentCustomTab.id, docIdx, 'title', e.target.value)}
                                    placeholder="Nama Dokumen..."
                                    className="w-full font-bold text-xs text-gray-900 bg-gray-50 px-2 py-1 rounded border border-gray-200 focus:bg-white"
                                  />
                                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-gray-500">
                                    <span
                                      className={`px-1.5 py-0.5 rounded font-black uppercase text-[9px] ${
                                        isPdf
                                          ? 'bg-red-50 text-red-700 border border-red-200'
                                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      }`}
                                    >
                                      {isPdf ? 'PDF' : 'EXCEL'}
                                    </span>
                                    {doc.fileSize && <span>• Ukuran: {doc.fileSize}</span>}
                                    {doc.uploadedAt && <span>• Diunggah: {doc.uploadedAt}</span>}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {doc.url && (
                                  <a
                                    href={doc.url}
                                    download={doc.fileName || doc.title}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-gray-500 hover:text-red-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                    title="Pratinjau / Unduh Berkas"
                                  >
                                    <Download className="w-4 h-4" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleCustomTabDeleteDoc(currentCustomTab.id, docIdx)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Dokumen"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="pt-1">
                              <input
                                type="text"
                                value={doc.description || ''}
                                onChange={(e) => handleCustomTabUpdateDoc(currentCustomTab.id, docIdx, 'description', e.target.value)}
                                placeholder="Keterangan singkat dokumen..."
                                className="w-full text-[11px] text-gray-600 bg-gray-50/70 px-2.5 py-1 rounded border border-gray-200 focus:bg-white"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Keamanan Administrator */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-red-600" />
                <span>Verifikasi Keamanan Administrator</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Sesi Admin Sah</span>
              </span>
            </div>
            <CaptchaBox
              onVerify={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              onValidate={(status) => {
                setIsCaptchaValid(status);
                if (status) setCaptchaError('');
              }}
              inputClassName="py-2 text-xs"
              helperText="Status sesi administrator aktif. Anda dapat langsung menyimpan perubahan materi atau judul tab Waisak."
            />
            {captchaError && (
              <p className="text-[11px] text-red-600 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{captchaError}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-black text-xs text-white bg-red-600 hover:bg-red-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Perubahan Waisak 2026</span>
            </button>
          </div>

        </form>

      </div>
    </div>,
    document.body
  );
}
