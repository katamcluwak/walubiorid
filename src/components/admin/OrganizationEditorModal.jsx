import React, { useState, useEffect } from 'react';
import {
  X,
  Building2,
  BookOpen,
  Users,
  Award,
  Music,
  Phone,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Upload,
  Camera,
  User,
  Sliders,
  Scissors,
  Loader2
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DEFAULT_ORGANIZATION_CONTENT } from '../../data/defaultSiteContent';
import { uploadFile } from '../../utils/fileUploadHelper';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import GoogleDriveIcon from '../common/GoogleDriveIcon';
import CaptchaBox from '../common/CaptchaBox';

// Helper kompresi gambar client-side (maksimum 600px, JPEG 85%) agar ramah penyimpanan
function compressImageFile(file, maxWidth = 600, quality = 0.85) {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve(e.target?.result || '');
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch {
          resolve(e.target?.result || '');
        }
      };
      img.src = e.target?.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function OrganizationEditorModal({
  isOpen,
  onClose,
  initialSection = 'profil',
  onSuccess
}) {
  const {
    organizationContent,
    updateOrganizationSection,
    resetOrganizationContent,
    currentUser,
    isAuthenticated
  } = useAdmin();

  const isAdmin = Boolean(isAuthenticated && (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator'));
  const [activeTab, setActiveTab] = useState(initialSection);
  const [uploadingLeaderIdx, setUploadingLeaderIdx] = useState(null);
  const [uploadError, setUploadError] = useState('');

  // Form states per section
  // 1. Profil
  const [profilData, setProfilData] = useState({
    title: '',
    tagline: '',
    overview: '',
    vision: '',
    missionText: '',
    identityName: '',
    identitySecretariat: ''
  });

  // 2. AD/ART
  const [adartData, setAdartData] = useState({
    title: '',
    subtitle: '',
    chapters: []
  });

  // 3. Struktur
  const [strukturData, setStrukturData] = useState({
    title: '',
    subtitle: '',
    leaders: [],
    departments: []
  });

  // 4. Dewan
  const [dewanData, setDewanData] = useState({
    title: '',
    kehormatan: '',
    pengawas: '',
    penyantun: '',
    vidyaka: ''
  });

  // 5. Himne
  const [himneData, setHimneData] = useState({
    title: '',
    label: '',
    composer: '',
    audioUrl: '',
    stanzasText: ''
  });
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [audioUploadError, setAudioUploadError] = useState('');

  // 6. Sekretariat
  const [sekretariatData, setSekretariatData] = useState({
    title: '',
    subtitle: '',
    staff: []
  });

  // Captcha validation (default true for authenticated admin)
  const [isCaptchaValid, setIsCaptchaValid] = useState(true);
  const [captchaError, setCaptchaError] = useState('');

  useEffect(() => {
    setActiveTab(initialSection || 'profil');
  }, [initialSection, isOpen]);

  useEffect(() => {
    if (organizationContent) {
      // 1. Profil
      const p = organizationContent.profil || {};
      setProfilData({
        title: p.title || '',
        tagline: p.tagline || 'Sekilas Profil',
        overview: p.overview || '',
        vision: p.vision || '',
        missionText: Array.isArray(p.mission) ? p.mission.join('\n') : '',
        identityName: p.identity?.name || '',
        identitySecretariat: p.identity?.secretariat || ''
      });

      // 2. AD/ART
      const a = organizationContent.adart || {};
      setAdartData({
        title: a.title || '',
        subtitle: a.subtitle || '',
        chapters: Array.isArray(a.chapters) ? [...a.chapters] : []
      });

      // 3. Struktur
      const s = organizationContent.struktur || {};
      const defaultLeaders = DEFAULT_ORGANIZATION_CONTENT.struktur.leaders || [];
      const currentLeaders = Array.isArray(s.leaders) && s.leaders.length > 0 ? s.leaders : defaultLeaders;
      
      // Auto-merge agar pimpinan inti (termasuk waketum Karuna Murdaya) selalu lengkap dan dapat diedit
      const mergedLeaders = defaultLeaders.map(dl => {
        const dlName = (dl.name || '').toLowerCase();
        const found = currentLeaders.find(cl => {
          const clName = (cl.name || '').toLowerCase();
          if (dlName.includes('basli')) return clName.includes('basli');
          if (dlName.includes('mellyana')) return clName.includes('mellyana');
          if (cl.id === dl.id) return true;
          if (cl.role === dl.role) return true;
          return false;
        });
        return found ? { ...dl, ...found, id: dl.id } : dl;
      });
      const extraLeaders = currentLeaders.filter(cl => {
        const clName = (cl.name || '').toLowerCase();
        if (clName.includes('basli') || clName.includes('mellyana')) return false;
        return !defaultLeaders.some(dl => dl.id === cl.id || (cl.name && dl.name && cl.name.toLowerCase().trim() === dl.name.toLowerCase().trim()));
      });
      const finalLeaders = [...mergedLeaders, ...extraLeaders];

      setStrukturData({
        title: s.title || '',
        subtitle: s.subtitle || '',
        leaders: finalLeaders,
        departments: Array.isArray(s.departments) ? [...s.departments] : []
      });

      // 4. Dewan
      const d = organizationContent.dewan || {};
      const lists = d.lists || [];
      const keh = lists.find(l => l.id === 'kehormatan')?.members || [];
      const peng = lists.find(l => l.id === 'pengawas')?.members || [];
      const peny = lists.find(l => l.id === 'penyantun')?.members || [];
      const vid = lists.find(l => l.id === 'vidyaka')?.description || '';
      setDewanData({
        title: d.title || '',
        kehormatan: keh.join('\n'),
        pengawas: peng.join('\n'),
        penyantun: peny.join('\n'),
        vidyaka: vid
      });

      // 5. Himne
      const h = organizationContent.himne || {};
      setHimneData({
        title: h.title || 'HIMNE WALUBI',
        label: h.label || 'Lirik Resmi',
        composer: h.composer || 'Karya Resmi DPP WALUBI',
        audioUrl: h.audioUrl || '',
        stanzasText: Array.isArray(h.stanzas) ? h.stanzas.join('\n\n---\n\n') : ''
      });

      // 6. Sekretariat
      const sek = organizationContent.sekretariat || {};
      let rawStaffList = Array.isArray(sek.staff) && sek.staff.length > 0 ? [...sek.staff] : [...(DEFAULT_ORGANIZATION_CONTENT?.sekretariat?.staff || [])];
      const hasYoga = rawStaffList.some(s => (s?.name || '').toLowerCase().includes('yoga sunjaya'));
      if (!hasYoga) {
        rawStaffList.push({ no: rawStaffList.length + 1, name: "Yoga Sunjaya", role: "Sekretariat", photo: "" });
      }
      const mansyurItem = rawStaffList.find(s => (s?.name || '').toLowerCase().includes('mansyur'));
      if (mansyurItem) {
        rawStaffList = rawStaffList.filter(s => !((s?.name || '').toLowerCase().includes('mansyur')));
        rawStaffList.push(mansyurItem);
      }
      const staffList = rawStaffList
        .filter(stf => !((stf?.name || '').toLowerCase().includes('sim hoat')))
        .map((stf, idx) => ({
          ...stf,
          no: idx + 1,
          photo: stf.photo || (stf.name?.toLowerCase().includes('rusidi') ? '/images/staff/rusidi.png' : '')
        }));
      setSekretariatData({
        title: sek.title || '',
        subtitle: sek.subtitle || '',
        staff: staffList
      });
    }
  }, [organizationContent, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();

    if (!isCaptchaValid && !isAdmin) {
      setCaptchaError('Mohon selesaikan verifikasi captcha keamanan sebelum menyimpan.');
      return;
    }

    if (activeTab === 'profil') {
      const missions = profilData.missionText.split('\n').map(s => s.trim()).filter(Boolean);
      updateOrganizationSection('profil', {
        title: profilData.title,
        tagline: profilData.tagline,
        overview: profilData.overview,
        vision: profilData.vision,
        mission: missions,
        identity: {
          name: profilData.identityName,
          nature: 'Sosial Keagamaan & Nirlaba',
          basis: 'Pancasila, UUD 1945 & Kitab Suci Tipitaka',
          secretariat: profilData.identitySecretariat
        }
      });
    } else if (activeTab === 'adart') {
      updateOrganizationSection('adart', {
        title: adartData.title,
        subtitle: adartData.subtitle,
        chapters: adartData.chapters
      });
    } else if (activeTab === 'struktur') {
      updateOrganizationSection('struktur', {
        ...(organizationContent?.struktur || {}),
        title: strukturData.title,
        subtitle: strukturData.subtitle,
        leaders: strukturData.leaders,
        departments: strukturData.departments,
        wasekjen: organizationContent?.struktur?.wasekjen || DEFAULT_ORGANIZATION_CONTENT.struktur.wasekjen,
        bidang: organizationContent?.struktur?.bidang || DEFAULT_ORGANIZATION_CONTENT.struktur.bidang
      });
    } else if (activeTab === 'dewan') {
      updateOrganizationSection('dewan', {
        ...(organizationContent?.dewan || {}),
        title: dewanData.title,
        vidyakaSabha: organizationContent?.dewan?.vidyakaSabha || DEFAULT_ORGANIZATION_CONTENT.dewan.vidyakaSabha,
        kehormatan: organizationContent?.dewan?.kehormatan || DEFAULT_ORGANIZATION_CONTENT.dewan.kehormatan,
        pengawas: organizationContent?.dewan?.pengawas || DEFAULT_ORGANIZATION_CONTENT.dewan.pengawas,
        penyantun: organizationContent?.dewan?.penyantun || DEFAULT_ORGANIZATION_CONTENT.dewan.penyantun,
        lists: [
          {
            id: 'kehormatan',
            category: 'Dewan Kehormatan',
            members: dewanData.kehormatan.split('\n').map(s => s.trim()).filter(Boolean)
          },
          {
            id: 'pengawas',
            category: 'Dewan Pengawas',
            members: dewanData.pengawas.split('\n').map(s => s.trim()).filter(Boolean)
          },
          {
            id: 'penyantun',
            category: 'Dewan Penyantun',
            members: dewanData.penyantun.split('\n').map(s => s.trim()).filter(Boolean)
          },
          {
            id: 'vidyaka',
            category: 'Vidyaka Sabha (Dewan Cendekiawan)',
            description: dewanData.vidyaka
          }
        ]
      });
    } else if (activeTab === 'himne') {
      const stanzas = himneData.stanzasText.split(/\n\s*---\s*\n/).map(s => s.trim()).filter(Boolean);
      updateOrganizationSection('himne', {
        title: himneData.title,
        label: himneData.label,
        composer: himneData.composer,
        audioUrl: himneData.audioUrl || '',
        stanzas
      });
    } else if (activeTab === 'sekretariat') {
      updateOrganizationSection('sekretariat', {
        title: sekretariatData.title,
        subtitle: sekretariatData.subtitle,
        staff: sekretariatData.staff
      });
    }

    if (onSuccess) onSuccess(`Materi bagian "${activeTab.toUpperCase()}" berhasil diperbarui!`);
    onClose();
  };

  const tabsConfig = [
    { id: 'profil', label: 'Profil & Sejarah', icon: Building2 },
    { id: 'adart', label: 'AD / ART', icon: BookOpen },
    { id: 'struktur', label: 'Struktur Organisasi', icon: Users },
    { id: 'dewan', label: 'Vidyaka Sabha', icon: Award },
    { id: 'himne', label: 'Himne WALUBI', icon: Music },
    { id: 'sekretariat', label: 'Tim Sekretariat', icon: Phone }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#163a83] to-[#0f2352] text-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                Pengaturan Materi Organisasi WALUBI
              </h3>
              <p className="text-[11px] text-blue-200">
                Pembaruan konten halaman Tentang Kami (Profil, AD/ART, Struktur, Dewan, Himne, Sekretariat)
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

        {/* Section Tabs inside modal */}
        <div className="bg-gray-100 p-2 border-b border-gray-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {tabsConfig.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                type="button"
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-5 text-xs text-gray-700">
          
          {/* TAB: PROFIL */}
          {activeTab === 'profil' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Judul Organisasi
                </label>
                <input
                  type="text"
                  value={profilData.title}
                  onChange={(e) => setProfilData({ ...profilData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Sekilas Profil & Sejarah Pendirian
                </label>
                <textarea
                  rows="4"
                  value={profilData.overview}
                  onChange={(e) => setProfilData({ ...profilData, overview: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Visi WALUBI
                  </label>
                  <textarea
                    rows="3"
                    value={profilData.vision}
                    onChange={(e) => setProfilData({ ...profilData, vision: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Misi WALUBI (1 baris per poin misi)
                  </label>
                  <textarea
                    rows="3"
                    value={profilData.missionText}
                    onChange={(e) => setProfilData({ ...profilData, missionText: e.target.value })}
                    placeholder="Contoh: Meningkatkan penghayatan ajaran..."
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white leading-relaxed"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Alamat Kantor Sekretariat
                </label>
                <input
                  type="text"
                  value={profilData.identitySecretariat}
                  onChange={(e) => setProfilData({ ...profilData, identitySecretariat: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white font-medium"
                />
              </div>
            </div>
          )}

          {/* TAB: AD/ART */}
          {activeTab === 'adart' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Judul Dokumen AD/ART
                </label>
                <input
                  type="text"
                  value={adartData.title}
                  onChange={(e) => setAdartData({ ...adartData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                    Daftar Bab & Ketetapan AD/ART ({adartData.chapters.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newChapter = {
                        id: `bab-${Date.now()}`,
                        chapter: `Bab Baru`,
                        content: `Uraian ketetapan pasal...`
                      };
                      setAdartData({ ...adartData, chapters: [...adartData.chapters, newChapter] });
                    }}
                    className="px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Bab</span>
                  </button>
                </div>

                {adartData.chapters.map((ch, idx) => (
                  <div key={ch.id || idx} className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={ch.chapter}
                        onChange={(e) => {
                          const copy = [...adartData.chapters];
                          copy[idx].chapter = e.target.value;
                          setAdartData({ ...adartData, chapters: copy });
                        }}
                        className="font-bold text-red-600 bg-white px-2.5 py-1 rounded-lg border border-gray-200 text-xs flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const copy = adartData.chapters.filter((_, i) => i !== idx);
                          setAdartData({ ...adartData, chapters: copy });
                        }}
                        className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows="2"
                      value={ch.content}
                      onChange={(e) => {
                        const copy = [...adartData.chapters];
                        copy[idx].content = e.target.value;
                        setAdartData({ ...adartData, chapters: copy });
                      }}
                      className="w-full bg-white p-2 rounded-lg border border-gray-200 text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: STRUKTUR */}
          {activeTab === 'struktur' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                  Pimpinan Utama Organisasi
                </span>
                {strukturData.leaders.map((ldr, idx) => (
                  <div key={ldr.id || idx} className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Jabatan</label>
                      <input
                        type="text"
                        value={ldr.role}
                        onChange={(e) => {
                          const copy = [...strukturData.leaders];
                          copy[idx].role = e.target.value;
                          setStrukturData({ ...strukturData, leaders: copy });
                        }}
                        className="w-full bg-white px-2 py-1 rounded-lg border border-gray-200 font-bold text-red-600 text-xs mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Nama Lengkap</label>
                      <input
                        type="text"
                        value={ldr.name}
                        onChange={(e) => {
                          const copy = [...strukturData.leaders];
                          copy[idx].name = e.target.value;
                          setStrukturData({ ...strukturData, leaders: copy });
                        }}
                        className="w-full bg-white px-2 py-1 rounded-lg border border-gray-200 font-bold text-gray-900 text-xs mt-1"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Deskripsi Tugas</label>
                      <input
                        type="text"
                        value={ldr.description}
                        onChange={(e) => {
                          const copy = [...strukturData.leaders];
                          copy[idx].description = e.target.value;
                          setStrukturData({ ...strukturData, leaders: copy });
                        }}
                        className="w-full bg-white px-2 py-1 rounded-lg border border-gray-200 text-xs mt-1"
                      />
                    </div>
                    {/* PENGATURAN EDIT FOTO PENGURUS */}
                    <div className="sm:col-span-2 bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-red-600" />
                          <span className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                            Pengaturan Edit Foto Pengurus
                          </span>
                        </div>
                        {ldr.photo ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            Foto Terpasang
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            Inisial / Monogram
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4 items-start">
                        {/* Preview Box dengan Sudut Curve Interaktif */}
                        <div className="flex flex-col items-center gap-1.5 shrink-0 self-center sm:self-start">
                          <div
                            className={`w-20 h-26 sm:w-24 sm:h-30 ${ldr.photoCurve || 'rounded-2xl'} overflow-hidden border-2 border-red-200/90 shadow-sm relative bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center transition-all`}
                          >
                            {ldr.photo ? (
                              <img
                                src={ldr.photo}
                                alt={ldr.name || 'Pratinjau'}
                                className={`w-full h-full ${ldr.photoFit || 'object-cover object-top'}`}
                              />
                            ) : (
                              <div className="text-center p-2">
                                <User className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                <span className="text-[9px] font-bold text-gray-400 block leading-tight">Inisial Aktif</span>
                              </div>
                            )}
                          </div>
                          <span className="text-[9px] font-semibold text-gray-500">
                            Pratinjau Curve
                          </span>
                        </div>

                        {/* Kontrol Edit Foto */}
                        <div className="flex-1 space-y-2.5 w-full">
                          {/* Tombol Aksi Upload & Preset */}
                          <div className="flex flex-wrap items-center gap-2">
                            <label className={`relative overflow-hidden cursor-pointer ${uploadingLeaderIdx === idx ? 'bg-red-400 cursor-wait' : 'bg-red-600 hover:bg-red-700'} text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all`}>
                              {uploadingLeaderIdx === idx ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingLeaderIdx === idx ? 'Mengunggah...' : 'Unggah Berkas Foto'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                disabled={uploadingLeaderIdx === idx}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    setUploadingLeaderIdx(idx);
                                    setUploadError('');
                                    const uploadResult = await uploadFile(file, 'leaders');
                                    const copy = [...strukturData.leaders];
                                    copy[idx].photo = uploadResult.url;
                                    setStrukturData({ ...strukturData, leaders: copy });
                                  } catch (err) {
                                    console.error('Gagal mengunggah foto pengurus:', err);
                                    setUploadError(err.message || 'Gagal mengunggah foto');
                                  } finally {
                                    setUploadingLeaderIdx(null);
                                    e.target.value = '';
                                  }
                                }}
                              />
                            </label>

                            {ldr.id === 'ketum' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = [...strukturData.leaders];
                                  copy[idx].photo = '/images/leaders/hartati-murdaya.png';
                                  setStrukturData({ ...strukturData, leaders: copy });
                                }}
                                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                                title="Gunakan Foto Resmi Ketua Umum WALUBI"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                <span>Foto Resmi Ketum</span>
                              </button>
                            )}

                            {ldr.photo && (
                              <button
                                type="button"
                                onClick={() => {
                                  const copy = [...strukturData.leaders];
                                  copy[idx].photo = '';
                                  setStrukturData({ ...strukturData, leaders: copy });
                                }}
                                className="px-2.5 py-1.5 bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus Foto</span>
                              </button>
                            )}
                          </div>

                          {/* Input URL Foto */}
                          <div>
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold text-gray-500 uppercase block">Atau Masukkan Tautan / URL Foto (Termasuk Google Drive)</label>
                              <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                                <GoogleDriveIcon className="w-3 h-3" />
                                <span>Support Google Drive</span>
                              </span>
                            </div>
                            <input
                              type="text"
                              placeholder="Contoh: /images/leaders/... atau https://drive.google.com/file/d/..."
                              value={ldr.photo || ''}
                              onChange={(e) => {
                                const formatted = formatGoogleDriveDirectImageUrl(e.target.value);
                                const copy = [...strukturData.leaders];
                                copy[idx].photo = formatted;
                                setStrukturData({ ...strukturData, leaders: copy });
                              }}
                              className="w-full bg-gray-50 focus:bg-white px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs mt-1 focus:ring-1 focus:ring-red-500 focus:outline-none font-mono"
                            />
                          </div>

                          {/* Pilihan Sudut Curve & Posisi Fokus Foto */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-gray-100">
                            {/* Sudut Curve */}
                            <div>
                              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1 mb-1">
                                <Sliders className="w-3 h-3 text-gray-400" />
                                <span>Bentuk Sudut (Curve)</span>
                              </label>
                              <select
                                value={ldr.photoCurve || 'rounded-2xl'}
                                onChange={(e) => {
                                  const copy = [...strukturData.leaders];
                                  copy[idx].photoCurve = e.target.value;
                                  setStrukturData({ ...strukturData, leaders: copy });
                                }}
                                className="w-full bg-gray-50 px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold cursor-pointer focus:bg-white"
                              >
                                <option value="rounded-2xl">Curve Sedang (16px - Direkomendasikan)</option>
                                <option value="rounded-3xl">Curve Kuat (24px)</option>
                                <option value="rounded-xl">Curve Halus (12px)</option>
                                <option value="rounded-full">Membulat Penuh (Lingkaran)</option>
                              </select>
                            </div>

                            {/* Posisi Fokus */}
                            <div>
                              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1 mb-1">
                                <Scissors className="w-3 h-3 text-gray-400" />
                                <span>Posisi Fokus / Pemotongan</span>
                              </label>
                              <select
                                value={ldr.photoFit || 'object-cover object-top'}
                                onChange={(e) => {
                                  const copy = [...strukturData.leaders];
                                  copy[idx].photoFit = e.target.value;
                                  setStrukturData({ ...strukturData, leaders: copy });
                                }}
                                className="w-full bg-gray-50 px-2 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold cursor-pointer focus:bg-white"
                              >
                                <option value="object-cover object-top">Fokus Atas / Wajah (Potret Formal)</option>
                                <option value="object-cover object-center">Fokus Tengah (Center)</option>
                                <option value="object-contain bg-white">Muat Utuh (Tanpa Terpotong)</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                  Bidang-Bidang DPP
                </span>
                {strukturData.departments.map((dept, idx) => (
                  <div key={dept.id || idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={dept.name}
                      onChange={(e) => {
                        const copy = [...strukturData.departments];
                        copy[idx].name = e.target.value;
                        setStrukturData({ ...strukturData, departments: copy });
                      }}
                      className="bg-white px-2 py-1 rounded-lg border border-gray-200 font-bold text-xs"
                    />
                    <input
                      type="text"
                      value={dept.description}
                      onChange={(e) => {
                        const copy = [...strukturData.departments];
                        copy[idx].description = e.target.value;
                        setStrukturData({ ...strukturData, departments: copy });
                      }}
                      className="bg-white px-2 py-1 rounded-lg border border-gray-200 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: DEWAN */}
          {activeTab === 'dewan' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-red-600 uppercase tracking-wider text-[11px]">
                    Dewan Kehormatan (1 nama per baris)
                  </label>
                  <textarea
                    rows="4"
                    value={dewanData.kehormatan}
                    onChange={(e) => setDewanData({ ...dewanData, kehormatan: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-red-600 uppercase tracking-wider text-[11px]">
                    Dewan Pengawas (1 nama per baris)
                  </label>
                  <textarea
                    rows="4"
                    value={dewanData.pengawas}
                    onChange={(e) => setDewanData({ ...dewanData, pengawas: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-xs leading-relaxed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-red-600 uppercase tracking-wider text-[11px]">
                    Dewan Penyantun (1 nama per baris)
                  </label>
                  <textarea
                    rows="3"
                    value={dewanData.penyantun}
                    onChange={(e) => setDewanData({ ...dewanData, penyantun: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-red-600 uppercase tracking-wider text-[11px]">
                    Vidyaka Sabha (Dewan Cendekiawan)
                  </label>
                  <textarea
                    rows="3"
                    value={dewanData.vidyaka}
                    onChange={(e) => setDewanData({ ...dewanData, vidyaka: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: HIMNE */}
          {activeTab === 'himne' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Judul Himne
                  </label>
                  <input
                    type="text"
                    value={himneData.title}
                    onChange={(e) => setHimneData({ ...himneData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                    Pencipta / Penulis Lagu
                  </label>
                  <input
                    type="text"
                    value={himneData.composer}
                    onChange={(e) => setHimneData({ ...himneData, composer: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                  Lirik Bait Himne WALUBI (Pisahkan tiap bait dengan tanda <code>---</code>)
                </label>
                <textarea
                  rows="8"
                  value={himneData.stanzasText}
                  onChange={(e) => setHimneData({ ...himneData, stanzasText: e.target.value })}
                  placeholder="Bait 1...&#10;&#10;---&#10;&#10;Bait 2..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white font-serif text-xs leading-relaxed"
                />
              </div>

              {/* PENGATURAN BERKAS AUDIO MP3 HIMNE WALUBI */}
              <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                    <Music className="w-4 h-4 text-red-600" />
                    <span>Berkas Audio Rekaman MP3 Himne WALUBI</span>
                  </div>
                  {himneData.audioUrl && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                      Audio Terpasang
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  Unggah berkas audio MP3 resmi Himne WALUBI agar pengunjung website dapat memutar lagu langsung di atas lirik himne.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.ogg"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setIsUploadingAudio(true);
                        setAudioUploadError('');
                        try {
                          const res = await uploadFile(file, 'audio');
                          if (res.success && res.url) {
                            setHimneData(prev => ({ ...prev, audioUrl: res.url }));
                          } else {
                            setAudioUploadError(res.message || 'Gagal mengunggah berkas audio.');
                          }
                        } catch (err) {
                          setAudioUploadError(err.message || 'Gagal mengunggah berkas audio.');
                        } finally {
                          setIsUploadingAudio(false);
                        }
                      }}
                    />
                    <div className="px-4 py-2.5 rounded-xl bg-white border border-dashed border-amber-300 hover:border-red-500 hover:bg-amber-50/80 transition-all text-xs font-bold text-gray-700 flex items-center justify-center gap-2">
                      {isUploadingAudio ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                          <span>Mengunggah audio MP3...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-red-600" />
                          <span>Pilih / Unggah Berkas MP3</span>
                        </>
                      )}
                    </div>
                  </label>

                  {himneData.audioUrl && (
                    <button
                      type="button"
                      onClick={() => setHimneData(prev => ({ ...prev, audioUrl: '' }))}
                      className="px-3 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-red-200"
                      title="Hapus berkas audio"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Audio</span>
                    </button>
                  )}
                </div>

                {audioUploadError && (
                  <p className="text-xs text-red-600 font-semibold">{audioUploadError}</p>
                )}

                {/* Input Tautan Manual / URL Audio */}
                <div className="space-y-1 pt-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">
                    Atau Tautan / URL Berkas Audio
                  </label>
                  <input
                    type="text"
                    value={himneData.audioUrl}
                    onChange={(e) => setHimneData({ ...himneData, audioUrl: e.target.value })}
                    placeholder="/uploads/audio/himne-walubi.mp3 atau https://..."
                    className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono"
                  />
                </div>

                {/* Preview Pemutar Audio Langsung */}
                {himneData.audioUrl && (
                  <div className="pt-2 border-t border-amber-200/50 space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-600 uppercase flex items-center gap-1">
                      <Music className="w-3 h-3 text-emerald-600" />
                      Pratinjau Pemutar Audio:
                    </span>
                    <audio
                      controls
                      src={himneData.audioUrl}
                      className="w-full h-10 rounded-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: SEKRETARIAT */}
          {activeTab === 'sekretariat' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1">
                <span className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                  Daftar Staf Sekretariat Jenderal ({sekretariatData.staff.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newStaff = {
                      no: sekretariatData.staff.length + 1,
                      name: 'Nama Staf',
                      role: 'Sekretariat'
                    };
                    setSekretariatData({ ...sekretariatData, staff: [...sekretariatData.staff, newStaff] });
                  }}
                  className="px-3 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Staf</span>
                </button>
              </div>

              <div className="space-y-2">
                {sekretariatData.staff.map((stf, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="w-6 text-center font-bold text-gray-400 text-xs">{idx + 1}</span>

                    {/* Avatar preview & file upload: 4x6 Portrait */}
                    <div className="relative group/avatar shrink-0">
                      <label
                        className="w-10 aspect-[4/6] rounded-lg border border-gray-300 bg-white flex items-center justify-center overflow-hidden cursor-pointer hover:border-red-400 transition-colors shadow-2xs relative"
                        title="Upload Pasfoto 4x6 cm"
                      >
                        {stf.photo ? (
                          <img src={stf.photo} alt={stf.name} className="w-full h-full object-cover object-top" />
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-[8px] text-gray-400 font-bold">4x6</span>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const dataUrl = await compressImageFile(file, 800, 0.85);
                            const copy = [...sekretariatData.staff];
                            copy[idx] = { ...copy[idx], photo: dataUrl || '' };
                            setSekretariatData({ ...sekretariatData, staff: copy });
                          }}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center text-white transition-opacity rounded-lg">
                          <Camera className="w-3.5 h-3.5" />
                        </div>
                      </label>
                    </div>

                    <input
                      type="text"
                      value={stf.name}
                      onChange={(e) => {
                        const copy = [...sekretariatData.staff];
                        copy[idx].name = e.target.value;
                        setSekretariatData({ ...sekretariatData, staff: copy });
                      }}
                      placeholder="Nama Lengkap Staf"
                      className="flex-1 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={stf.role}
                      onChange={(e) => {
                        const copy = [...sekretariatData.staff];
                        copy[idx].role = e.target.value;
                        setSekretariatData({ ...sekretariatData, staff: copy });
                      }}
                      placeholder="Jabatan"
                      className="w-44 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-red-600 font-semibold"
                    />
                    {stf.photo && (
                      <button
                        type="button"
                        onClick={() => {
                          const copy = [...sekretariatData.staff];
                          copy[idx].photo = '';
                          setSekretariatData({ ...sekretariatData, staff: copy });
                        }}
                        className="text-xs text-gray-400 hover:text-red-500 p-1 cursor-pointer"
                        title="Hapus foto"
                      >
                        Hapus Foto
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const copy = sekretariatData.staff.filter((_, i) => i !== idx);
                        setSekretariatData({ ...sekretariatData, staff: copy });
                      }}
                      className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                      title="Hapus staf ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Keamanan Captcha */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <Sparkles className="w-4 h-4 text-red-600" />
                <span>Verifikasi Keamanan Administrator</span>
              </div>
              {isAdmin && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Admin Terverifikasi
                </span>
              )}
            </div>
            {!isAdmin ? (
              <>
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
              </>
            ) : (
              <p className="text-xs text-gray-500">
                Anda masuk sebagai administrator terdaftar ({currentUser?.name || currentUser?.role || 'Admin'}). Verifikasi captcha otomatis terpenuhi.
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
              disabled={!isCaptchaValid && !isAdmin}
              className={`px-5 py-2.5 rounded-xl font-black text-xs text-white shadow-md transition-all flex items-center gap-2 ${
                isCaptchaValid || isAdmin
                  ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed opacity-60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Perubahan Materi</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
