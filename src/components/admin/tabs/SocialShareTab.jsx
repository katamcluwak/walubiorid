import React, { useState, useEffect } from 'react';
import {
  Share2,
  Send,
  Globe,
  Radio,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Shield,
  Layers,
  Key,
  MessageSquare,
  Sparkles,
  Copy,
  Check,
  Eye,
  EyeOff,
  Code2,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import {
  fetchSocialShareConfigApi,
  saveSocialShareConfigApi,
  testSocialShareConnectionApi,
  broadcastArticleApi
} from '../../../services/api';
import { useAdmin } from '../../../context/AdminContext';

export default function SocialShareTab({ articles: propArticles, showToast }) {
  const { allArticles = [], articles = [] } = useAdmin();
  const currentArticles = (propArticles && propArticles.length > 0) 
    ? propArticles 
    : (articles && articles.length > 0 ? articles : allArticles);
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Form states
  const [enabled, setEnabled] = useState(false);
  const [autoPostOnPublish, setAutoPostOnPublish] = useState(true);
  const [siteUrl, setSiteUrl] = useState('https://walubi.or.id');

  // Webhook
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [showPayloadSchema, setShowPayloadSchema] = useState(false);

  // Telegram
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [showTelegramToken, setShowTelegramToken] = useState(false);

  // Facebook
  const [facebookEnabled, setFacebookEnabled] = useState(false);
  const [facebookPageId, setFacebookPageId] = useState('');
  const [facebookToken, setFacebookToken] = useState('');
  const [showFacebookToken, setShowFacebookToken] = useState(false);

  // Instagram
  const [instagramEnabled, setInstagramEnabled] = useState(false);
  const [instagramUserId, setInstagramUserId] = useState('');
  const [instagramToken, setInstagramToken] = useState('');
  const [showInstagramToken, setShowInstagramToken] = useState(false);

  // Testing states
  const [testingPlatform, setTestingPlatform] = useState(null);
  const [testResult, setTestResult] = useState(null);

  // Manual broadcast states
  const [selectedArticleId, setSelectedArticleId] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Load config on mount
  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetchSocialShareConfigApi();
      if (res.success && res.data) {
        const d = res.data;
        setConfig(d);
        setEnabled(Boolean(d.enabled));
        setAutoPostOnPublish(d.autoPostOnPublish !== false);
        setSiteUrl(d.siteUrl || 'https://walubi.or.id');

        // Webhook
        setWebhookEnabled(Boolean(d.platforms?.webhook?.enabled));
        setWebhookUrl(d.platforms?.webhook?.url || '');

        // Telegram
        setTelegramEnabled(Boolean(d.platforms?.telegram?.enabled));
        setTelegramChatId(d.platforms?.telegram?.chatId || '');

        // Facebook
        setFacebookEnabled(Boolean(d.platforms?.facebook?.enabled));
        setFacebookPageId(d.platforms?.facebook?.pageId || '');

        // Instagram
        setInstagramEnabled(Boolean(d.platforms?.instagram?.enabled));
        setInstagramUserId(d.platforms?.instagram?.igUserId || '');
      }
    } catch (err) {
      console.warn('Gagal memuat konfigurasi social share:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  // Set default selected article for manual broadcast
  useEffect(() => {
    if (currentArticles.length > 0 && !selectedArticleId) {
      const published = currentArticles.find(a => !a.status || a.status === 'published') || currentArticles[0];
      if (published) setSelectedArticleId(String(published.id));
    }
  }, [currentArticles, selectedArticleId]);

  // Handle Save
  const handleSave = async (e) => {
    e?.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError('');

    const payload = {
      enabled,
      autoPostOnPublish,
      siteUrl,
      platforms: {
        webhook: {
          enabled: webhookEnabled,
          url: webhookUrl,
          ...(webhookSecret ? { secret: webhookSecret } : {})
        },
        telegram: {
          enabled: telegramEnabled,
          chatId: telegramChatId,
          ...(telegramBotToken ? { botToken: telegramBotToken } : {})
        },
        facebook: {
          enabled: facebookEnabled,
          pageId: facebookPageId,
          ...(facebookToken ? { pageAccessToken: facebookToken } : {})
        },
        instagram: {
          enabled: instagramEnabled,
          igUserId: instagramUserId,
          ...(instagramToken ? { accessToken: instagramToken } : {})
        }
      }
    };

    try {
      const res = await saveSocialShareConfigApi(payload);
      if (res.success) {
        setSaveSuccess(true);
        setConfig(res.data);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setSaveError(res.error || 'Gagal menyimpan konfigurasi');
      }
    } catch (err) {
      setSaveError(err.message || 'Terjadi kesalahan saat menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Test Connection
  const handleTest = async (platformName, customConfig = {}) => {
    setTestingPlatform(platformName);
    setTestResult(null);

    try {
      const res = await testSocialShareConnectionApi(platformName, customConfig);
      setTestResult({
        platform: platformName,
        success: res.success,
        data: res.result,
        error: res.error || res.result?.reason
      });
    } catch (err) {
      setTestResult({
        platform: platformName,
        success: false,
        error: err.message
      });
    } finally {
      setTestingPlatform(null);
    }
  };

  // Handle Manual Broadcast
  const handleManualBroadcast = async () => {
    if (!selectedArticleId) return;
    setIsBroadcasting(true);
    setBroadcastResult(null);

    try {
      const res = await broadcastArticleApi(selectedArticleId);
      setBroadcastResult(res);
      // Reload config to update recent logs
      loadConfig();
    } catch (err) {
      setBroadcastResult({ success: false, error: err.message });
    } finally {
      setIsBroadcasting(false);
    }
  };

  const samplePayloadJson = JSON.stringify({
    event: "article.published",
    timestamp: new Date().toISOString(),
    article: {
      id: 7397,
      title: "Dari Mrapen dilanjutkan ke Umbul Jumprit, Dua Unsur Utama Waisak...",
      summary: "Rangkaian Waisak Nasional 2570 BE/2026 memasuki tahap penting setelah dua prosesi utama...",
      url: "https://walubi.or.id/berita/7397",
      imageUrl: "https://walubi.or.id/wp-content/uploads/2026/05/1000025429.webp",
      category: "Waisak Nasional",
      author: "Dewan Pengurus Pusat WALUBI",
      hashtags: ["#WALUBI", "#UmatBuddha", "#Waisak2570BE", "#Borobudur"],
      fullCaption: "📰 Dari Mrapen dilanjutkan ke Umbul Jumprit...\n\nhttps://walubi.or.id/berita/7397\n\n#WALUBI #UmatBuddha"
    }
  }, null, 2);

  const activePlatformsCount = [
    webhookEnabled,
    telegramEnabled,
    facebookEnabled,
    instagramEnabled
  ].filter(Boolean).length;

  const selectedArticle = currentArticles.find(a => String(a.id) === String(selectedArticleId));

  if (isLoading) {
    return (
      <div className="p-12 text-center text-gray-500 space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
        <p className="text-sm font-semibold">Memuat konfigurasi integrasi media sosial...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#132347] via-[#1a3668] to-[#0f172a] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="absolute -right-8 -bottom-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-blue-400 animate-pulse" />
                <span>Auto-Social Share Hub</span>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${enabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-gray-500/20 text-gray-300 border border-gray-400/30'}`}>
                {enabled ? '● Sistem Aktif' : '○ Dinonaktifkan'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/10 text-white border border-white/15">
                {activePlatformsCount} Saluran Siap
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Otomasi Publikasi ke Media Sosial WALUBI
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed font-normal">
              Setiap artikel berita resmi yang diterbitkan di portal <strong>walubi.or.id</strong> dapat secara otomatis disiarkan serentak ke saluran Facebook Page, Instagram, Telegram, maupun integrasi webhook (Make / n8n / Zapier) dalam hitungan detik.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer ${
                isSaving ? 'opacity-70 cursor-wait' : ''
              }`}
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </button>
          </div>
        </div>

        {/* Save alerts */}
        {saveSuccess && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Konfigurasi integrasi media sosial berhasil disimpan dan langsung aktif!</span>
          </div>
        )}
        {saveError && (
          <div className="mt-4 p-3 rounded-2xl bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-bold flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}
      </div>

      {/* 2. Master Switches & Site URL */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-5 shadow-xs">
        <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-600" />
          <span>Sakelar Utama & Basis URL Portal</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Master Toggle */}
          <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black text-gray-900">Aktifkan Sistem Auto-Post Global</p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Mengaktifkan seluruh kapabilitas penyiaran otomatis dan manual
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Auto Post on Publish */}
          <div className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black text-gray-900">Siarkan Otomatis Saat Terbit</p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Langsung posting ke saluran aktif saat admin menyimpan artikel berstatus 'published'
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={autoPostOnPublish}
                onChange={(e) => setAutoPostOnPublish(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </div>

        {/* Site URL input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-gray-500" />
            <span>Alamat Domain Resmi Portal (Canonical Base URL)</span>
          </label>
          <input
            type="text"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            placeholder="https://walubi.or.id"
            className="w-full px-3.5 py-2.5 text-xs bg-white border border-gray-200 rounded-xl font-mono text-gray-800 focus:border-blue-600 focus:outline-hidden"
          />
          <p className="text-[10px] text-gray-500">
            Digunakan untuk merangkai tautan artikel yang valid (cth: <code className="font-mono text-blue-600">https://walubi.or.id/berita/123</code>).
          </p>
        </div>
      </div>

      {/* 3. Platform Configurations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* PLATFORM A: WEBHOOK OTOMASI (Make / n8n / Zapier) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900">Webhook Otomasi (Make / n8n / Zapier)</h4>
                  <p className="text-[10px] text-amber-700 font-semibold">Paling direkomendasikan & stabil untuk multi-platform</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={webhookEnabled}
                  onChange={(e) => setWebhookEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed font-normal">
              Kirim data artikel ke satu URL Webhook di Make.com, n8n, atau Zapier untuk diteruskan secara otomatis ke Facebook, Instagram, Twitter, LinkedIn, dan Discord.
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700">Webhook URL</label>
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://hook.eu2.make.com/..."
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-amber-600 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center justify-between">
                  <span>Secret Token (Opsional untuk X-WALUBI-Signature)</span>
                  {config?.platforms?.webhook?.hasSecret && (
                    <span className="text-[10px] text-emerald-600 font-mono">Tersimpan ({config.platforms.webhook.secretMasked})</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showWebhookSecret ? 'text' : 'password'}
                    value={webhookSecret}
                    onChange={(e) => setWebhookSecret(e.target.value)}
                    placeholder="Kosongkan jika tidak ada perubahan..."
                    className="w-full px-3 py-2 pr-9 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-amber-600 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showWebhookSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Collapsible Schema Viewer */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowPayloadSchema(!showPayloadSchema)}
                  className="text-[11px] text-amber-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showPayloadSchema ? 'Sembunyikan Contoh Payload' : 'Lihat Contoh Payload Webhook'}</span>
                  {showPayloadSchema ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                {showPayloadSchema && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[10px] relative overflow-x-auto max-h-48 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(samplePayloadJson);
                        setCopiedPayload(true);
                        setTimeout(() => setCopiedPayload(false), 2000);
                      }}
                      className="absolute top-2 right-2 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[9px] flex items-center gap-1"
                    >
                      {copiedPayload ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPayload ? 'Tersalin' : 'Salin JSON'}</span>
                    </button>
                    <pre>{samplePayloadJson}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Method: POST (JSON)</span>
            <button
              type="button"
              disabled={!webhookUrl || testingPlatform === 'webhook'}
              onClick={() => handleTest('webhook', { url: webhookUrl, secret: webhookSecret })}
              className="px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {testingPlatform === 'webhook' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Uji Kirim Webhook</span>
            </button>
          </div>
        </div>

        {/* PLATFORM B: TELEGRAM CHANNEL / GROUP */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900">Telegram Channel / Group</h4>
                  <p className="text-[10px] text-sky-700 font-semibold">Integrasi langsung resmi tanpa biaya perantara</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={telegramEnabled}
                  onChange={(e) => setTelegramEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-600"></div>
              </label>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed font-normal">
              Siarkan berita seketika beserta foto sampul, format HTML, dan tombol baca langsung ke kanal umat Buddha di Telegram.
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center justify-between">
                  <span>Telegram Bot Token</span>
                  {config?.platforms?.telegram?.hasBotToken && (
                    <span className="text-[10px] text-emerald-600 font-mono">Tersimpan ({config.platforms.telegram.botTokenMasked})</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showTelegramToken ? 'text' : 'password'}
                    value={telegramBotToken}
                    onChange={(e) => setTelegramBotToken(e.target.value)}
                    placeholder="Contoh: 123456789:ABCdefGhIJKlmNoPQ..."
                    className="w-full px-3 py-2 pr-9 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-sky-600 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTelegramToken(!showTelegramToken)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTelegramToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700">Chat ID / Channel Username</label>
                <input
                  type="text"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="Contoh: @dppwalubi_official atau -100123456789"
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-sky-600 focus:outline-hidden"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 text-[10px] text-sky-800 space-y-1">
                <span className="font-bold block">💡 3 Langkah Singkat Pengaturan:</span>
                <p>1. Buat bot via <code className="font-bold">@BotFather</code> di Telegram untuk mendapatkan Bot Token.</p>
                <p>2. Jadikan bot tersebut sebagai <strong>Administrator</strong> di Channel/Grup Telegram Anda.</p>
                <p>3. Masukkan username channel (cth: <code className="font-bold">@walubi_id</code>) ke kolom Chat ID di atas.</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] text-gray-500">API: Telegram Bot API</span>
            <button
              type="button"
              disabled={(!telegramChatId && !config?.platforms?.telegram?.chatId) || testingPlatform === 'telegram'}
              onClick={() => handleTest('telegram', { chatId: telegramChatId, botToken: telegramBotToken })}
              className="px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {testingPlatform === 'telegram' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Uji Kirim Telegram</span>
            </button>
          </div>
        </div>

        {/* PLATFORM C: FACEBOOK PAGE (Meta Graph API) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900">Facebook Page Resmi</h4>
                  <p className="text-[10px] text-blue-700 font-semibold">Meta Graph API v19.0 (Halaman Resmi)</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={facebookEnabled}
                  onChange={(e) => setFacebookEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed font-normal">
              Publikasikan otomatis foto artikel dan naskah rilis pers ke Halaman Resmi Facebook DPP WALUBI.
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700">Facebook Page ID</label>
                <input
                  type="text"
                  value={facebookPageId}
                  onChange={(e) => setFacebookPageId(e.target.value)}
                  placeholder="Contoh: 1029384756..."
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center justify-between">
                  <span>Page Access Token (Long-Lived)</span>
                  {config?.platforms?.facebook?.hasToken && (
                    <span className="text-[10px] text-emerald-600 font-mono">Tersimpan ({config.platforms.facebook.tokenMasked})</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showFacebookToken ? 'text' : 'password'}
                    value={facebookToken}
                    onChange={(e) => setFacebookToken(e.target.value)}
                    placeholder="Kosongkan jika tidak ada perubahan token..."
                    className="w-full px-3 py-2 pr-9 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFacebookToken(!showFacebookToken)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showFacebookToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Izin: pages_manage_posts</span>
            <button
              type="button"
              disabled={(!facebookPageId && !config?.platforms?.facebook?.pageId) || testingPlatform === 'facebook'}
              onClick={() => handleTest('facebook', { pageId: facebookPageId, pageAccessToken: facebookToken })}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {testingPlatform === 'facebook' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Uji Kirim Facebook</span>
            </button>
          </div>
        </div>

        {/* PLATFORM D: INSTAGRAM BUSINESS (Meta Graph API) */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center font-bold">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900">Instagram Professional (@dppwalubi_pusat)</h4>
                  <p className="text-[10px] text-pink-700 font-semibold">Instagram Content Publishing API</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={instagramEnabled}
                  onChange={(e) => setInstagramEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-pink-600"></div>
              </label>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed font-normal">
              Otomatis unggah feed foto dan caption ke akun Instagram resmi WALUBI (Akun Instagram harus bertipe Bisnis/Kreator terhubung ke FB Page).
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700">Instagram User ID</label>
                <input
                  type="text"
                  value={instagramUserId}
                  onChange={(e) => setInstagramUserId(e.target.value)}
                  placeholder="Contoh: 17841400..."
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-pink-600 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center justify-between">
                  <span>User Access Token</span>
                  {config?.platforms?.instagram?.hasToken && (
                    <span className="text-[10px] text-emerald-600 font-mono">Tersimpan ({config.platforms.instagram.tokenMasked})</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showInstagramToken ? 'text' : 'password'}
                    value={instagramToken}
                    onChange={(e) => setInstagramToken(e.target.value)}
                    placeholder="Kosongkan jika tidak ada perubahan token..."
                    className="w-full px-3 py-2 pr-9 text-xs bg-gray-50 border border-gray-200 rounded-xl font-mono text-gray-800 focus:bg-white focus:border-pink-600 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowInstagramToken(!showInstagramToken)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showInstagramToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Izin: instagram_content_publish</span>
            <button
              type="button"
              disabled={(!instagramUserId && !config?.platforms?.instagram?.igUserId) || testingPlatform === 'instagram'}
              onClick={() => handleTest('instagram', { igUserId: instagramUserId, accessToken: instagramToken })}
              className="px-3.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-800 border border-pink-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {testingPlatform === 'instagram' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Uji Kirim Instagram</span>
            </button>
          </div>
        </div>
      </div>

      {/* Test Result Toast/Banner */}
      {testResult && (
        <div className={`p-4 rounded-2xl border text-xs font-medium flex items-start gap-3 animate-in fade-in duration-200 ${
          testResult.success
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          {testResult.success ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1 flex-1">
            <span className="font-bold block uppercase tracking-wider text-[10px]">
              Hasil Uji Koneksi: {testResult.platform}
            </span>
            <p className="text-xs">
              {testResult.success ? (testResult.data?.message || 'Uji koneksi berhasil!') : `Uji gagal: ${testResult.error}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTestResult(null)}
            className="text-gray-400 hover:text-gray-600 cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* 4. Manual Broadcast Studio */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Studio Penyiaran Manual (Siarkan Berita Sekarang)</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih artikel berita yang sudah ada untuk langsung disiarkan ulang ke seluruh saluran media sosial yang aktif
            </p>
          </div>

          <button
            type="button"
            onClick={handleManualBroadcast}
            disabled={!selectedArticleId || isBroadcasting}
            className={`px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isBroadcasting ? 'opacity-70 cursor-wait' : ''
            }`}
          >
            {isBroadcasting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isBroadcasting ? 'Menyiarkan ke Medsos...' : '⚡ Siarkan Sekarang ke Medsos'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-bold text-gray-700">Pilih Berita yang Ingin Disiarkan</label>
            <select
              value={selectedArticleId}
              onChange={(e) => setSelectedArticleId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
            >
              {currentArticles.map((art) => (
                <option key={art.id} value={art.id}>
                  [{art.category || 'Berita'}] {art.title} ({art.publishedDate || 'Terbaru'})
                </option>
              ))}
            </select>

            {selectedArticle && (
              <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200 text-xs space-y-2">
                <span className="font-bold text-gray-700 block">Pratinjau Teks yang Akan Diposting:</span>
                <p className="font-black text-gray-900">{selectedArticle.title}</p>
                <p className="text-gray-600 text-[11px] line-clamp-3 leading-relaxed">
                  {selectedArticle.excerpt || selectedArticle.quote || 'Tanpa ringkasan naskah.'}
                </p>
                <div className="text-[10px] text-blue-600 font-mono">
                  Link: {siteUrl}/berita/{selectedArticle.id}
                </div>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/60 text-xs space-y-2.5 flex flex-col justify-between">
            <div className="space-y-1.5">
              <span className="font-bold text-blue-900 block">Status Saluran Penerima:</span>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between">
                  <span>Webhook:</span>
                  <span className={webhookEnabled ? 'text-emerald-700 font-bold' : 'text-gray-400'}>
                    {webhookEnabled ? '● Aktif' : '○ Tidak'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Telegram Channel:</span>
                  <span className={telegramEnabled ? 'text-emerald-700 font-bold' : 'text-gray-400'}>
                    {telegramEnabled ? '● Aktif' : '○ Tidak'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Facebook Page:</span>
                  <span className={facebookEnabled ? 'text-emerald-700 font-bold' : 'text-gray-400'}>
                    {facebookEnabled ? '● Aktif' : '○ Tidak'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Instagram:</span>
                  <span className={instagramEnabled ? 'text-emerald-700 font-bold' : 'text-gray-400'}>
                    {instagramEnabled ? '● Aktif' : '○ Tidak'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-gray-500">
              * Hanya saluran berstatus 'Aktif' yang akan menerima pengiriman otomatis.
            </p>
          </div>
        </div>

        {/* Broadcast execution result */}
        {broadcastResult && (
          <div className="p-4 rounded-2xl bg-slate-900 text-white text-xs space-y-2 border border-slate-800">
            <span className="font-bold text-amber-400 block uppercase tracking-wider text-[10px]">
              Laporan Hasil Eksekusi Penyiaran:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                <span className="block text-gray-400">Webhook</span>
                <span className={broadcastResult.data?.results?.webhook?.success ? 'text-emerald-400' : 'text-gray-400'}>
                  {broadcastResult.data?.results?.webhook?.success ? '✓ Terkirim' : (broadcastResult.data?.results?.webhook?.reason || broadcastResult.data?.results?.webhook?.error || 'Dilewati')}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                <span className="block text-gray-400">Telegram</span>
                <span className={broadcastResult.data?.results?.telegram?.success ? 'text-emerald-400' : 'text-gray-400'}>
                  {broadcastResult.data?.results?.telegram?.success ? '✓ Terkirim' : (broadcastResult.data?.results?.telegram?.reason || broadcastResult.data?.results?.telegram?.error || 'Dilewati')}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                <span className="block text-gray-400">Facebook</span>
                <span className={broadcastResult.data?.results?.facebook?.success ? 'text-emerald-400' : 'text-gray-400'}>
                  {broadcastResult.data?.results?.facebook?.success ? '✓ Terkirim' : (broadcastResult.data?.results?.facebook?.reason || broadcastResult.data?.results?.facebook?.error || 'Dilewati')}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                <span className="block text-gray-400">Instagram</span>
                <span className={broadcastResult.data?.results?.instagram?.success ? 'text-emerald-400' : 'text-gray-400'}>
                  {broadcastResult.data?.results?.instagram?.success ? '✓ Terkirim' : (broadcastResult.data?.results?.instagram?.reason || broadcastResult.data?.results?.instagram?.error || 'Dilewati')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. Recent Broadcast History Log */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Riwayat Aktivitas Penyiaran Media Sosial</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Log aktivitas publikasi otomatis dan manual ke kanal media sosial
            </p>
          </div>
          <button
            type="button"
            onClick={loadConfig}
            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
            title="Muat Ulang Log"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {(!config?.logs || config.logs.length === 0) ? (
          <div className="py-8 text-center text-gray-400 text-xs font-medium">
            Belum ada catatan aktivitas penyiaran media sosial.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Judul Berita</th>
                  <th className="py-2.5 px-3">Pemicu</th>
                  <th className="py-2.5 px-3">Status Saluran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {config.logs.map((log) => {
                  const d = new Date(log.timestamp);
                  const timeFormatted = d.toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <tr key={log.id} className="hover:bg-gray-50/80">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-gray-600 whitespace-nowrap">
                        {timeFormatted}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-gray-900 max-w-xs truncate">
                        {log.articleTitle || `Artikel #${log.articleId}`}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          log.triggeredBy === 'auto_publish'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {log.triggeredBy === 'auto_publish' ? 'Otomatis' : 'Manual'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {Object.entries(log.results || {}).map(([plat, res]) => (
                            <span
                              key={plat}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                res?.success
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : res?.skipped
                                  ? 'bg-gray-100 text-gray-500'
                                  : 'bg-red-100 text-red-800'
                              }`}
                              title={res?.message || res?.error || res?.reason || ''}
                            >
                              {plat}: {res?.success ? '✓' : res?.skipped ? '-' : '✕'}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
