import React, { useState, useRef, useEffect } from 'react';
import { sanitizeArticleHtml } from '../../utils/sanitizeHtml';
import { formatArticleParagraphs, autoOrganizeParagraphs } from '../../utils/formatArticleContent';
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus,
  Eye,
  Edit3,
  Code,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Sparkles
} from 'lucide-react';
import { compressImage } from '../../utils/imageCompressor';
import { formatGoogleDriveDirectImageUrl } from '../../utils/googleDrive';
import GoogleDriveIcon from './GoogleDriveIcon';

export default function RichTextEditor({
  name,
  value = '',
  onChange,
  onPasteText,
  placeholder = "Tulis isi berita atau warta secara lengkap... (Tekan Enter untuk paragraf baru)",
  minHeight = "260px"
}) {
  const [viewMode, setViewMode] = useState('editor'); // 'editor' | 'preview' | 'html'
  const [formatNotice, setFormatNotice] = useState('');
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const lastEmittedValueRef = useRef(null);

  // Sync value from props to editor DOM only on external value change or mode switch
  useEffect(() => {
    if (editorRef.current && viewMode === 'editor') {
      if (value === lastEmittedValueRef.current) return;
      const normalizedHtml = formatArticleParagraphs(value || '');
      const sanitizedValue = sanitizeArticleHtml(normalizedHtml);
      if (editorRef.current.innerHTML !== sanitizedValue) {
        editorRef.current.innerHTML = sanitizedValue;
      }
      lastEmittedValueRef.current = value;
    }
  }, [value, viewMode]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastEmittedValueRef.current = html;
      onChange(html);
    }
  };

  const handleEditorFocus = () => {
    try {
      document.execCommand?.('defaultParagraphSeparator', false, 'p');
    } catch {
      // ignore unsupported browser command
    }
  };

  const handleEditorPaste = (e) => {
    const plainText = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
    if (!plainText || !plainText.trim()) return;

    e.preventDefault();
    handleEditorFocus();

    const formattedHtml = sanitizeArticleHtml(autoOrganizeParagraphs(plainText));
    const editorEl = editorRef.current;
    if (editorEl) {
      editorEl.focus();
      const currentText = (editorEl.textContent || '').trim();
      if (!currentText) {
        editorEl.innerHTML = formattedHtml;
      } else {
        const inserted = document.execCommand?.('insertHTML', false, formattedHtml);
        if (!inserted) {
          editorEl.innerHTML += formattedHtml;
        }
      }
      handleInput();
      setFormatNotice('Paragraf otomatis dirapikan');
      setTimeout(() => setFormatNotice(''), 3000);
    }

    if (typeof onPasteText === 'function') {
      onPasteText(plainText);
    }
  };

  const handleAutoFormatParagraphs = () => {
    const currentRaw = editorRef.current && viewMode === 'editor'
      ? editorRef.current.innerHTML
      : (value || '');
    if (!String(currentRaw).trim()) return;
    const formatted = sanitizeArticleHtml(autoOrganizeParagraphs(currentRaw));
    if (editorRef.current && viewMode === 'editor') {
      editorRef.current.innerHTML = formatted;
    }
    lastEmittedValueRef.current = formatted;
    onChange(formatted);
    setFormatNotice('Paragraf berhasil dirapikan!');
    setTimeout(() => setFormatNotice(''), 2500);
  };

  const executeCommand = (command, commandValue = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
      handleEditorFocus();
      document.execCommand(command, false, commandValue);
      handleInput();
    }
  };

  const handleAddLink = () => {
    const url = prompt('Masukkan URL tautan:', 'https://');
    if (url && url !== 'https://') {
      executeCommand('createLink', url);
    }
  };

  const handleInsertImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await compressImage(file, { maxWidth: 1200, quality: 0.8 });
      executeCommand('insertImage', result.dataUrl);
    } catch (err) {
      console.error(err);
      alert('Gagal menyisipkan gambar: ' + err.message);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Word and character count calculation
  const textContent = (value || '').replace(/<[^>]*>/g, '').trim();
  const wordCount = textContent ? textContent.split(/\s+/).length : 0;
  const charCount = textContent.length;

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-xs transition-all focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100">
      {/* Optional hidden input so standard form submissions always carry current HTML */}
      {name && <input type="hidden" name={name} value={value || ''} />}

      {/* Hidden file input for inline images */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInsertImage}
      />

      {/* Toolbar */}
      <div className="bg-gray-50/90 border-b border-gray-200 p-2 flex flex-wrap items-center justify-between gap-1.5 backdrop-blur-xs select-none">
        <div className="flex flex-wrap items-center gap-1">
          {/* Headings */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<h2>')}
              className="px-2 py-1 text-xs font-black text-gray-700 hover:bg-gray-100 rounded cursor-pointer"
              title="Judul Bab (Heading 2)"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<h3>')}
              className="px-2 py-1 text-xs font-black text-gray-700 hover:bg-gray-100 rounded cursor-pointer"
              title="Sub-judul (Heading 3)"
            >
              H3
            </button>
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<p>')}
              className="px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded cursor-pointer"
              title="Paragraf Normal"
            >
              P
            </button>
          </div>

          {/* Text Styling */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => executeCommand('bold')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Tebal (Ctrl+B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('italic')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Miring (Ctrl+I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('underline')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Garis Bawah (Ctrl+U)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Alignment */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => executeCommand('justifyLeft')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Rata Kiri"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('justifyCenter')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Rata Tengah"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('justifyFull')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Rata Kanan Kiri (Justify)"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Lists & Quotes */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => executeCommand('insertUnorderedList')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Daftar Poin (Bullet List)"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('insertOrderedList')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Daftar Angka (Numbered List)"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('formatBlock', '<blockquote>')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Kutipan (Quote)"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inserts: Link, Image, HR */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={handleAddLink}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Sisipkan Tautan (Link)"
            >
              <LinkIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Sisipkan Gambar di Teks"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => executeCommand('insertHorizontalRule')}
              className="p-1.5 text-gray-700 hover:text-red-600 hover:bg-gray-100 rounded cursor-pointer"
              title="Garis Pemisah"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 1-Click Auto Paragraph Formatter */}
          <button
            type="button"
            onClick={handleAutoFormatParagraphs}
            className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            title="Otomatis memecah teks panjang menjadi paragraf rapi berspasi"
          >
            <Sparkles className="w-3 h-3 text-red-600" />
            <span>Rapikan Paragraf</span>
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center bg-gray-200/80 p-0.5 rounded-lg text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              viewMode === 'editor' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Edit3 className="w-3 h-3" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              viewMode === 'preview' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Pratinjau</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('html')}
            className={`px-2 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              viewMode === 'html' ? 'bg-white text-red-600 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Code className="w-3 h-3" />
            <span>HTML</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      {viewMode === 'editor' && (
        <div
          ref={editorRef}
          contentEditable
          onFocus={handleEditorFocus}
          onInput={handleInput}
          onPaste={handleEditorPaste}
          style={{ minHeight, maxHeight: '420px' }}
          data-placeholder={placeholder}
          className="p-4 text-sm text-gray-800 focus:outline-none overflow-y-auto leading-relaxed article-content prose max-w-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:pointer-events-none"
        />
      )}

      {/* Live Reader Preview Mode */}
      {viewMode === 'preview' && (
        <div
          style={{ minHeight, maxHeight: '420px' }}
          className="p-4 bg-gray-50/50 overflow-y-auto"
        >
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-2xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-red-600 mb-2 block">
              Pratinjau Tampilan Pembaca
            </span>
            {value ? (
              <div
                className="text-sm text-gray-700 leading-relaxed article-content prose max-w-none text-justify"
                dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(formatArticleParagraphs(value)) }}
              />
            ) : (
              <p className="text-xs text-gray-400 italic">Belum ada konten untuk ditampilkan.</p>
            )}
          </div>
        </div>
      )}

      {/* Raw HTML Mode */}
      {viewMode === 'html' && (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight }}
          className="w-full p-4 text-xs font-mono text-gray-800 bg-gray-900 text-emerald-400 focus:outline-none resize-y"
          placeholder="<p>Tulis kode HTML di sini...</p>"
        />
      )}

      {/* Footer Info: Word & Character Count */}
      <div className="bg-gray-50 border-t border-gray-100 px-3 py-1.5 flex items-center justify-between text-[11px] text-gray-400">
        <div className="flex items-center gap-3">
          <span>{wordCount} kata</span>
          <span>•</span>
          <span>{charCount} karakter</span>
          <span>•</span>
          <span>Estimasi baca: ~{Math.max(1, Math.ceil(wordCount / 200))} menit</span>
        </div>
        <div className="text-[10px] text-gray-400 hidden sm:block">
          {formatNotice ? (
            <span className="text-emerald-600 font-bold">✨ {formatNotice}</span>
          ) : (
            <span>Enter = paragraf baru • Paste teks otomatis tertata</span>
          )}
        </div>
      </div>
    </div>
  );
}
