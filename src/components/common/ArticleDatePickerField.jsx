import React from 'react';
import { Calendar } from 'lucide-react';
import {
  formatIndonesianDatePreview,
  getTodayDateInputValue
} from '../../utils/articleDate';

/**
 * Reusable date picker field for news article publish/backdate selection.
 */
export default function ArticleDatePickerField({
  id = 'art-publish-date',
  name = 'publishDate',
  value,
  onChange,
  label = 'Tanggal Berita'
}) {
  const safeValue = value || getTodayDateInputValue();

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
          {label}
        </label>
        <button
          type="button"
          onClick={() => onChange(getTodayDateInputValue())}
          className="text-[10px] font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          title="Atur ulang ke tanggal hari ini"
        >
          Hari Ini
        </button>
      </div>
      <div className="relative flex items-center">
        <Calendar className="w-3.5 h-3.5 text-red-600 absolute left-3 pointer-events-none" />
        <input
          id={id}
          name={name}
          type="date"
          required
          value={safeValue}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-red-600 font-semibold text-gray-800"
        />
      </div>
      <p className="text-[10px] text-gray-500 font-medium">
        Tampil sebagai: <span className="font-bold text-gray-700">{formatIndonesianDatePreview(safeValue)}</span>
      </p>
    </div>
  );
}
