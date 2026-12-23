import React from 'react';
import {
  X,
  Clock,
  MapPin,
  Users,
  ImageIcon,
  Upload,
  Trash2,
  Hash,
  Sparkles
} from 'lucide-react';
import {
  calculateReadTime,
  extractSmartQuote,
  generateSmartExcerpt,
  generate5SmartHashtags
} from '../../context/AdminContext';

export default function ArticleEditorModal({
  isOpen,
  onClose,
  editingArticle,
  currentUser,
  isPengurusMajelis,
  isPengurusDpd,
  categoriesList,
  articleCategory,
  setArticleCategory,
  articleDpd,
  setArticleDpd,
  articleMajelis,
  setArticleMajelis,
  dpdList,
  majelisList,
  articleImages,
  setArticleImages,
  articleHashtags,
  setArticleHashtags,
  articleTagInput,
  setArticleTagInput,
  articleExcerpt,
  setArticleExcerpt,
  articleContent,
  setArticleContent,
  handleArticleSubmit,
  showToast
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-6 border border-gray-100 flex flex-col max-h-[92vh]">
        
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <h3 className="text-lg font-black text-gray-900">
            {editingArticle?.id ? 'Edit Berita / Warta' : 'Tambah Berita Baru'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleArticleSubmit} className="overflow-y-auto p-6 sm:p-8 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="art-title" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Judul Berita (Wajib)
            </label>
            <input
              id="art-title"
              name="title"
              type="text"
              required
              defaultValue={editingArticle?.title || ''}
              placeholder="Contoh: WALUBI Gelar Karya Bakti Kesehatan..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="art-category" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Kategori Berita
              </label>
              {isPengurusMajelis ? (
                <div className="w-full px-3 py-2 text-xs bg-emerald-50 border border-emerald-300 rounded-xl font-bold text-emerald-800 flex items-center justify-between">
                  <span>Warta Majelis</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900 font-semibold">Terkunci (Akun Majelis)</span>
                  <input type="hidden" name="category" value="Warta Majelis" />
                </div>
              ) : isPengurusDpd ? (
                <div className="w-full px-3 py-2 text-xs bg-red-50 border border-red-300 rounded-xl font-bold text-red-800 flex items-center justify-between">
                  <span>Warta DPD Walubi</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-200 text-red-900 font-semibold">Terkunci (Akun DPD)</span>
                  <input type="hidden" name="category" value="Warta DPD Walubi" />
                </div>
              ) : (
                <select
                  id="art-category"
                  name="category"
                  value={articleCategory}
                  onChange={(e) => {
                    const newCat = e.target.value;
                    setArticleCategory(newCat);
                    setArticleHashtags(generate5SmartHashtags(articleContent, editingArticle?.title || '', newCat, articleDpd, articleMajelis));
                  }}
                  className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold"
                >
                  {categoriesList.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="art-author" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Penulis / Pengarang
              </label>
              <input
                id="art-author"
                name="author"
                type="text"
                defaultValue={
                  editingArticle?.author ||
                  (isPengurusMajelis
                    ? `${currentUser?.leader || currentUser?.name} (${currentUser?.majelisName || currentUser?.majelisCode})`
                    : isPengurusDpd
                    ? `${currentUser?.leader || 'Pengurus'} (DPD WALUBI ${currentUser?.dpdProvince})`
                    : (currentUser?.name || 'walubi_4dm1n'))
                }
                className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl font-semibold"
              />
            </div>

            {/* Auto Calculated Reading Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Estimasi Waktu Baca (Otomatis)
              </label>
              <div className="px-3 py-2 text-xs bg-red-50 border border-red-200 rounded-xl font-bold text-red-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-red-600" />
                  <span>{calculateReadTime(`${articleContent} ${articleExcerpt}`)}</span>
                </span>
                <span className="text-[10px] text-gray-500 font-normal">
                  ~{`${articleContent} ${articleExcerpt}`.replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).filter(Boolean).length} kata
                </span>
              </div>
            </div>
          </div>

          {/* Conditional DPD / Majelis Selection in Admin Article Modal */}
          {articleCategory === 'Warta DPD Walubi' && (
            <div className="p-3.5 bg-red-50/80 border border-red-200 rounded-xl space-y-1.5">
              <label className="block text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                <span>Wilayah DPD WALUBI</span>
              </label>
              {isPengurusDpd ? (
                <div className="w-full px-3 py-2 text-xs bg-white border border-red-300 rounded-lg font-bold text-red-900 flex items-center justify-between">
                  <span>{currentUser?.dpdProvince}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-semibold">Wilayah Anda</span>
                  <input type="hidden" name="dpd" value={currentUser?.dpdProvince} />
                </div>
              ) : (
                <select
                  name="dpd"
                  value={articleDpd}
                  onChange={(e) => {
                    setArticleDpd(e.target.value);
                    setArticleHashtags(generate5SmartHashtags(articleContent, editingArticle?.title || '', 'Warta DPD Walubi', e.target.value, articleMajelis));
                  }}
                  className="w-full px-3 py-2 text-xs bg-white border border-red-300 rounded-lg font-semibold"
                  required
                >
                  <option value="">-- Pilih DPD Terkait --</option>
                  {dpdList.map((dpd) => (
                    <option key={dpd.id || dpd.province} value={dpd.province}>
                      {dpd.province} {dpd.leader ? `(Ketua: ${dpd.leader})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {articleCategory === 'Warta Majelis' && (
            <div className="p-3.5 bg-amber-50/85 border border-amber-200 rounded-xl space-y-1.5">
              <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-700" />
                <span>Majelis Agama Buddha Terkait</span>
              </label>
              {isPengurusMajelis ? (
                <div className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg font-bold text-amber-900 flex items-center justify-between">
                  <span>{currentUser?.majelisName || currentUser?.majelisCode}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">Organisasi Anda</span>
                  <input type="hidden" name="majelis" value={currentUser?.majelisName || currentUser?.majelisCode} />
                </div>
              ) : (
                <select
                  name="majelis"
                  value={articleMajelis}
                  onChange={(e) => {
                    setArticleMajelis(e.target.value);
                    setArticleHashtags(generate5SmartHashtags(articleContent, editingArticle?.title || '', 'Warta Majelis', articleDpd, e.target.value));
                  }}
                  className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg font-semibold"
                  required
                >
                  <option value="">-- Pilih Majelis Terkait --</option>
                  {majelisList.map((m) => (
                    <option key={m.id || m.code} value={m.name}>
                      {m.name} ({m.code})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Upload Gambar & Kolase Otomatis */}
          <div className="space-y-2.5 p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-red-600" />
                  <span>Upload Gambar / Foto Dokumentasi</span>
                </label>
                <p className="text-[11px] text-gray-500">
                  Mendukung multi-upload foto. Jika ada 2 foto atau lebih, otomatis ditampilkan sebagai kolase rapi.
                </p>
              </div>
              <span className="text-xs font-bold text-red-600 bg-red-100 px-2.5 py-0.5 rounded-full">
                {articleImages.length} Foto
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label className="w-full sm:w-auto px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                <span>Upload Foto dari Perangkat</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach((file) => {
                      if (!file.type.startsWith('image/')) return;
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        if (event.target?.result) {
                          setArticleImages((prev) => [...prev, event.target.result]);
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>

              <input
                id="art-image"
                name="image"
                type="text"
                defaultValue={editingArticle?.image || ''}
                placeholder="Atau masukkan URL thumbnail (https://...)"
                className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl"
              />
            </div>

            {/* Uploaded images strip */}
            {articleImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2">
                {articleImages.map((img, idx) => (
                  <div key={`cms-img-${idx}`} className="group relative aspect-4/3 rounded-xl overflow-hidden bg-gray-900 border border-gray-200 shadow-2xs">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/70 text-white">
                      {idx === 0 ? 'Utama' : `#${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setArticleImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-sm"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Kolom Hashtag */}
          <div className="space-y-2 p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-red-600" />
                <span>Kolom Hashtag & Topik Berita</span>
              </label>
              <span className="text-[11px] text-gray-400">Tekan Enter untuk menambah</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Contoh: #Waisak, #BaktiSosial..."
                value={articleTagInput}
                onChange={(e) => setArticleTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (articleTagInput.trim()) {
                      const tag = articleTagInput.trim().startsWith('#') ? articleTagInput.trim() : `#${articleTagInput.trim()}`;
                      if (!articleHashtags.includes(tag)) {
                        setArticleHashtags((prev) => [...prev, tag]);
                      }
                      setArticleTagInput('');
                    }
                  }
                }}
                className="w-full px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl"
              />
              <button
                type="button"
                onClick={() => {
                  if (articleTagInput.trim()) {
                    const tag = articleTagInput.trim().startsWith('#') ? articleTagInput.trim() : `#${articleTagInput.trim()}`;
                    if (!articleHashtags.includes(tag)) {
                      setArticleHashtags((prev) => [...prev, tag]);
                    }
                    setArticleTagInput('');
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
              >
                + Tag
              </button>
            </div>

            {/* Active Hashtags */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {articleHashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-xs font-bold text-gray-700 shadow-2xs"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => setArticleHashtags((prev) => prev.filter((t) => t !== tag))}
                    className="text-gray-400 hover:text-red-600 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Excerpt */}
          <div className="space-y-1.5">
            <label htmlFor="art-excerpt" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Ringkasan Berita (Excerpt Singkat)
            </label>
            <textarea
              id="art-excerpt"
              name="excerpt"
              rows={2}
              required
              value={articleExcerpt}
              onChange={(e) => setArticleExcerpt(e.target.value)}
              placeholder="Ringkasan 1-2 kalimat untuk kartu depan..."
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600"
            />
          </div>

          {/* Content with Auto Excerpt & 5 Hashtags on Paste */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="art-content" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Isi Konten Berita Lengkap (HTML didukung)
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!articleContent.trim()) return;
                  const titleVal = editingArticle?.title || document.getElementById('art-title')?.value || '';
                  const smartExcerpt = generateSmartExcerpt(articleContent, titleVal, articleCategory);
                  setArticleExcerpt(smartExcerpt);
                  const smartTags = generate5SmartHashtags(articleContent, titleVal, articleCategory, articleDpd, articleMajelis);
                  setArticleHashtags(smartTags);
                  showToast('✨ Intisari Berita & 5 Hashtag berhasil dibuat otomatis!');
                }}
                className="text-[11px] font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer bg-red-50 hover:bg-red-100 px-2.5 py-0.5 rounded-lg border border-red-200 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-red-600" />
                <span>Ambil Intisari Berita & 5 Hashtag</span>
              </button>
            </div>
            <textarea
              id="art-content"
              name="content"
              rows={7}
              value={articleContent}
              onChange={(e) => setArticleContent(e.target.value)}
              onPaste={(e) => {
                const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
                if (pastedText && pastedText.trim().length > 30) {
                  const titleVal = editingArticle?.title || document.getElementById('art-title')?.value || '';
                  const smartExcerpt = generateSmartExcerpt(pastedText, titleVal, articleCategory);
                  setArticleExcerpt(smartExcerpt);
                  const smartTags = generate5SmartHashtags(pastedText, titleVal, articleCategory, articleDpd, articleMajelis);
                  setArticleHashtags(smartTags);
                  showToast('✨ Intisari Berita dan 5 Hashtag otomatis berhasil dibuat dari naskah!');
                }
              }}
              placeholder="Ketik atau tempel isi berita lengkap di sini... (Ketika ditempel, sistem otomatis membuat Ringkasan & 5 Hashtag)"
              className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-mono"
            />
          </div>

          {/* Auto Quote Preview */}
          {extractSmartQuote(articleContent, articleExcerpt) && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs space-y-1">
              <span className="font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Intisari Quote Otomatis yang Terbentuk</span>
              </span>
              <p className="italic text-gray-800 font-medium">
                "{extractSmartQuote(articleContent, articleExcerpt)}"
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              {editingArticle?.id ? 'Simpan Perubahan Berita' : 'Terbitkan Berita Baru'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
