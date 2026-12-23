import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  PieChart as PieIcon,
  BarChart3,
  TrendingUp,
  Target,
  MapPin,
  Sparkles,
  Info,
  Calendar,
  Users,
  Activity,
  Layers,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Trash2,
  Edit2,
  RotateCcw,
  X,
  AlertCircle
} from 'lucide-react';

const ID_NUMBER_FORMATTER = new Intl.NumberFormat('id-ID');
import * as XLSX from 'xlsx';
import { useAdmin } from '../../context/AdminContext';
import AnimatedCounter from '../common/AnimatedCounter';
import {
  BAKSOS_YEARLY_DATA,
  BAKSOS_CATEGORIES_DATA,
  BAKSOS_RADAR_DATA,
  BAKSOS_MAP_REGIONS,
  BAKSOS_SUMMARY_METRICS
} from '../../data/baksosData';

export default function BaksosChartsSection() {
  const {
    baksosContent,
    addBaksosYearlyRecord,
    updateBaksosYearlyRecord,
    deleteBaksosYearlyRecord,
    resetBaksosYearlyData,
    currentUser,
    isAuthenticated
  } = useAdmin();

  // Otorisasi: History Baksos hanya dapat diedit dan ditambah oleh admin saja
  const isAdmin = Boolean(
    isAuthenticated &&
    (currentUser?.role === 'Super Administrator' || currentUser?.role === 'Administrator')
  );

  // Dynamic yearly data synced with AdminContext / LocalStorage
  const yearlyData = useMemo(() => {
    if (Array.isArray(baksosContent?.yearlyData) && baksosContent.yearlyData.length > 0) {
      return baksosContent.yearlyData;
    }
    return BAKSOS_YEARLY_DATA;
  }, [baksosContent?.yearlyData]);

  // Dynamic start & end years
  const startYear = useMemo(() => {
    if (!yearlyData.length) return 1999;
    return Math.min(...yearlyData.map((d) => Number(d.year)));
  }, [yearlyData]);

  const endYear = useMemo(() => {
    if (!yearlyData.length) return 2026;
    return Math.max(...yearlyData.map((d) => Number(d.year)));
  }, [yearlyData]);

  // Dynamic cumulative patients and years active
  const totalPatientsFromData = useMemo(() => {
    if (!yearlyData.length) return BAKSOS_SUMMARY_METRICS.totalPatients;
    return yearlyData[yearlyData.length - 1].cumulative || yearlyData.reduce((s, i) => s + Number(i.patients), 0);
  }, [yearlyData]);

  // Ref & State untuk animasi counter modul angka saat digulung / scroll ke viewport
  const metricsRef = useRef(null);
  const [hasMetricsAnimated, setHasMetricsAnimated] = useState(false);

  useEffect(() => {
    if (!metricsRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasMetricsAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(metricsRef.current);
    return () => observer.disconnect();
  }, []);

  // Chart Tabs: 'pie' | 'bar' | 'area' | 'radar' | 'map'
  const [activeTab, setActiveTab] = useState('pie');
  
  // Interactive hover states
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredYear, setHoveredYear] = useState(null);
  const [hoveredRadarPoint, setHoveredRadarPoint] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(BAKSOS_MAP_REGIONS[0]);
  const [tableSearch, setTableSearch] = useState('');
  const [barMetricMode, setBarMetricMode] = useState('yearly'); // 'yearly' | 'category'

  // Modal State for Adding / Editing Yearly Data directly from History Section
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [modalYear, setModalYear] = useState('');
  const [modalPatients, setModalPatients] = useState('');
  const [modalEvents, setModalEvents] = useState('1');
  const [modalHighlight, setModalHighlight] = useState('');
  const [editingRecordYear, setEditingRecordYear] = useState(null);
  const [recordToast, setRecordToast] = useState('');

  // Format number
  const fmt = (num) => ID_NUMBER_FORMATTER.format(num);

  const handleOpenAddRecord = () => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki wewenang untuk menambah data History Baksos.');
      return;
    }
    setEditingRecordYear(null);
    const nextY = endYear ? endYear + 1 : 2027;
    setModalYear(nextY.toString());
    setModalPatients('');
    setModalEvents('1');
    setModalHighlight('');
    setIsRecordModalOpen(true);
  };

  const handleOpenEditRecord = (record) => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki wewenang untuk mengedit data History Baksos.');
      return;
    }
    setEditingRecordYear(record.year);
    setModalYear(record.year.toString());
    setModalPatients(record.patients.toString());
    setModalEvents((record.events || 1).toString());
    setModalHighlight(record.highlight || '');
    setIsRecordModalOpen(true);
  };

  const handleSaveModalRecord = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const y = parseInt(modalYear, 10);
    const p = parseInt(modalPatients, 10);
    const ev = parseInt(modalEvents, 10) || 1;

    if (!y || isNaN(y) || y < 1950 || y > 2100) {
      alert('Tahun tidak valid. Masukkan tahun antara 1950 - 2100.');
      return;
    }
    if (isNaN(p) || p < 0) {
      alert('Jumlah pasien harus berupa angka valid (minimal 0).');
      return;
    }

    const payload = {
      year: y,
      patients: p,
      events: ev,
      highlight: modalHighlight.trim() || `Bakti Sosial WALUBI Tahun ${y}`
    };

    if (editingRecordYear) {
      updateBaksosYearlyRecord(editingRecordYear, payload);
      setRecordToast(`Data kegiatan baksos tahun ${y} berhasil diperbarui.`);
    } else {
      addBaksosYearlyRecord(payload);
      setRecordToast(`Data kegiatan baksos tahun ${y} berhasil ditambahkan dan otomatis terintegrasi ke 5 visualisasi grafik!`);
    }

    setIsRecordModalOpen(false);
    setTimeout(() => setRecordToast(''), 4500);
  };

  const handleDeleteRecord = (year) => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki wewenang untuk menghapus data History Baksos.');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus data baksos tahun ${year}?`)) {
      deleteBaksosYearlyRecord(year);
      setRecordToast(`Data baksos tahun ${year} telah dihapus.`);
      setTimeout(() => setRecordToast(''), 3500);
    }
  };

  // --------------------------------------------------------------------------
  // 1. DIAGRAM LINGKARAN (PIE / DONUT CHART) CALCULATION
  // --------------------------------------------------------------------------
  const totalCategoryPatients = useMemo(() => {
    return BAKSOS_CATEGORIES_DATA.reduce((sum, item) => sum + item.count, 0);
  }, []);

  const pieSlices = useMemo(() => {
    let cumulativeAngle = 0;
    return BAKSOS_CATEGORIES_DATA.map((cat) => {
      const fraction = cat.count / totalCategoryPatients;
      const angle = fraction * 360;
      const startAngle = cumulativeAngle;
      const endAngle = cumulativeAngle + angle;
      cumulativeAngle += angle;

      // Calculate SVG Arc path (Donut)
      const rOuter = 135;
      const rInner = 75;
      const cx = 170;
      const cy = 170;

      const toRad = (deg) => (deg - 90) * (Math.PI / 180);
      const x1 = cx + rOuter * Math.cos(toRad(startAngle));
      const y1 = cy + rOuter * Math.sin(toRad(startAngle));
      const x2 = cx + rOuter * Math.cos(toRad(endAngle));
      const y2 = cy + rOuter * Math.sin(toRad(endAngle));

      const x3 = cx + rInner * Math.cos(toRad(endAngle));
      const y3 = cy + rInner * Math.sin(toRad(endAngle));
      const x4 = cx + rInner * Math.cos(toRad(startAngle));
      const y4 = cy + rInner * Math.sin(toRad(startAngle));

      const largeArc = angle > 180 ? 1 : 0;

      const d = [
        `M ${x1} ${y1}`,
        `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2} ${y2}`,
        `L ${x3} ${y3}`,
        `A ${rInner} ${rInner} 0 ${largeArc} 0 ${x4} ${y4}`,
        'Z'
      ].join(' ');

      // Mid angle for callout or label
      const midAngle = startAngle + angle / 2;
      const midRad = toRad(midAngle);
      const labelX = cx + (rOuter + 18) * Math.cos(midRad);
      const labelY = cy + (rOuter + 18) * Math.sin(midRad);

      return {
        ...cat,
        d,
        startAngle,
        endAngle,
        midAngle,
        labelX,
        labelY
      };
    });
  }, [totalCategoryPatients]);

  // --------------------------------------------------------------------------
  // 2. GRAFIK BATANG (BAR / COLUMN CHART)
  // --------------------------------------------------------------------------
  const maxYearlyPatient = useMemo(() => {
    return Math.max(50000, ...yearlyData.map((d) => Number(d.patients) || 0));
  }, [yearlyData]);

  // --------------------------------------------------------------------------
  // 3. GRAFIK AREA (AREA CHART) - KUMULATIF
  // --------------------------------------------------------------------------
  const areaChartPoints = useMemo(() => {
    const width = 800;
    const height = 280;
    const paddingLeft = 60;
    const paddingRight = 30;
    const paddingTop = 30;
    const paddingBottom = 40;

    const maxCumulative = yearlyData.length > 0 ? (yearlyData[yearlyData.length - 1].cumulative || 1) : 1;
    const innerW = width - paddingLeft - paddingRight;
    const innerH = height - paddingTop - paddingBottom;

    const denom = yearlyData.length > 1 ? yearlyData.length - 1 : 1;
    const coords = yearlyData.map((d, idx) => {
      const x = paddingLeft + (idx / denom) * innerW;
      const y = paddingTop + innerH - (d.cumulative / maxCumulative) * innerH;
      return { ...d, x, y };
    });

    // Create SVG Path for Area & Line
    let pathD = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      // Smooth cubic bezier
      const prev = coords[i - 1];
      const cur = coords[i];
      const cx1 = prev.x + (cur.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (cur.x - prev.x) / 2;
      const cy2 = cur.y;
      pathD += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${cur.x} ${cur.y}`;
    }

    const baselineY = paddingTop + innerH;
    const areaD = `${pathD} L ${coords[coords.length - 1].x} ${baselineY} L ${coords[0].x} ${baselineY} Z`;

    return { coords, pathD, areaD, width, height, baselineY, innerH, innerW, paddingLeft, maxCumulative };
  }, [yearlyData]);

  // --------------------------------------------------------------------------
  // 4. GRAFIK RADAR (RADAR CHART)
  // --------------------------------------------------------------------------
  const radarGeometry = useMemo(() => {
    const cx = 175;
    const cy = 175;
    const r = 120;
    const numAxes = BAKSOS_RADAR_DATA.length;
    const angleStep = (2 * Math.PI) / numAxes;

    // Grid circles / polygons (5 levels: 20%, 40%, 60%, 80%, 100%)
    const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0].map((level) => {
      const points = [];
      for (let i = 0; i < numAxes; i++) {
        const a = i * angleStep - Math.PI / 2;
        const x = cx + r * level * Math.cos(a);
        const y = cy + r * level * Math.sin(a);
        points.push(`${x},${y}`);
      }
      return points.join(' ');
    });

    // Axes lines & labels
    const axes = BAKSOS_RADAR_DATA.map((item, i) => {
      const a = i * angleStep - Math.PI / 2;
      const x2 = cx + r * Math.cos(a);
      const y2 = cy + r * Math.sin(a);
      const labelX = cx + (r + 28) * Math.cos(a);
      const labelY = cy + (r + 20) * Math.sin(a);

      const valR = (item.score / item.fullMark) * r;
      const pointX = cx + valR * Math.cos(a);
      const pointY = cy + valR * Math.sin(a);

      return {
        ...item,
        x1: cx,
        y1: cy,
        x2,
        y2,
        labelX,
        labelY,
        pointX,
        pointY
      };
    });

    const dataPolygon = axes.map((ax) => `${ax.pointX},${ax.pointY}`).join(' ');

    return { cx, cy, r, gridLevels, axes, dataPolygon };
  }, []);

  // --------------------------------------------------------------------------
  // 5. EXPORT XLSX DATA
  // --------------------------------------------------------------------------
  const handleExportXlsx = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Tahunan (Dynamic)
      const wsYearly = XLSX.utils.json_to_sheet(
        yearlyData.map((y) => ({
          'Tahun': y.year,
          'Jumlah Pasien': y.patients,
          'Total Kumulatif': y.cumulative,
          'Jumlah Misi Baksos': y.events,
          'Lokasi & Momen Kegiatan': y.highlight
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsYearly, 'Rekap Tahunan');

      // Sheet 2: Kategori
      const wsCategory = XLSX.utils.json_to_sheet(
        BAKSOS_CATEGORIES_DATA.map((c) => ({
          'Kategori Layanan': c.label,
          'Jumlah Pasien': c.count,
          'Persentase (%)': c.percentage,
          'Deskripsi Tindakan Medis': c.description
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsCategory, 'Kategori Layanan');

      // Sheet 3: Sebaran Wilayah
      const wsRegions = XLSX.utils.json_to_sheet(
        BAKSOS_MAP_REGIONS.map((r) => ({
          'Wilayah / Provinsi': r.name,
          'Jumlah Pasien Terlayani': r.patients,
          'Persentase Kontribusi (%)': r.percentage,
          'Titik Lokasi Utama': r.cities.join(', '),
          'Keterangan Misi Kemanusiaan': r.description
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsRegions, 'Sebaran Wilayah');

      XLSX.writeFile(wb, `Rekap-Resmi-Bakti-Sosial-WALUBI-${startYear}-${endYear}.xlsx`);
    } catch (e) {
      console.error('Gagal export XLSX:', e);
    }
  };

  // Filtered Table Data
  const filteredTableData = useMemo(() => {
    if (!tableSearch) return yearlyData;
    const q = tableSearch.toLowerCase();
    return yearlyData.filter(
      (y) =>
        y.year.toString().includes(q) ||
        (y.highlight && y.highlight.toLowerCase().includes(q)) ||
        y.patients.toString().includes(q)
    );
  }, [tableSearch, yearlyData]);

  return (
    <section className="bg-white rounded-3xl border border-gray-200 p-5 sm:p-8 md:p-10 space-y-8 shadow-xs">
      
      {/* 1. Header & Metric Highlights */}
      <div className="pb-6 border-b border-gray-100 space-y-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-100 text-red-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-red-600 animate-spin" />
            Rekam Jejak Historis {startYear} - {endYear}
          </span>
          <span className="text-xs text-gray-400 font-semibold">• Data Resmi XLSX</span>
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
          Visualisasi Data Pelayanan Baksos WALUBI
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 max-w-2xl font-normal leading-relaxed">
          Data rekam pelayanan kesehatan gratis dan aksi kemanusiaan DPP WALUBI lintas dekade. Disajikan dalam 5 model visualisasi statistik komprehensif.
        </p>
      </div>

      {/* 2. Top Summary Metrics Cards (Dengan Animasi Menghitung / Counter) */}
      <div ref={metricsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-red-50 to-rose-50 border border-red-200/80 space-y-1 group hover:-translate-y-1 transition-all duration-300">
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">Total Pasien Terlayani</span>
          <div className="text-xl sm:text-3xl font-black text-red-700 tracking-tight">
            <AnimatedCounter value={`${fmt(totalPatientsFromData)}+`} isVisible={hasMetricsAnimated} />
          </div>
          <span className="text-[11px] text-red-600 font-medium">Jiwa Menerima Manfaat</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 space-y-1 group hover:-translate-y-1 transition-all duration-300">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">Operasi Katarak & Mata</span>
          <div className="text-xl sm:text-3xl font-black text-blue-700 tracking-tight">
            <AnimatedCounter value={`${fmt(BAKSOS_SUMMARY_METRICS.cataractSurgeries)}+`} isVisible={hasMetricsAnimated} />
          </div>
          <span className="text-[11px] text-blue-600 font-medium">Bebas dari Kebutaan</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 space-y-1 group hover:-translate-y-1 transition-all duration-300">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Kacamata & Poli Gigi</span>
          <div className="text-xl sm:text-3xl font-black text-emerald-700 tracking-tight">
            <AnimatedCounter value="148.850+" isVisible={hasMetricsAnimated} />
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">Pasien Gigi & Refraksi Mata</span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 space-y-1 group hover:-translate-y-1 transition-all duration-300">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Jangkauan Pengabdian</span>
          <div className="text-xl sm:text-3xl font-black text-amber-700 tracking-tight">
            <AnimatedCounter value={`${yearlyData.length} Tahun`} isVisible={hasMetricsAnimated} />
          </div>
          <span className="text-[11px] text-amber-600 font-medium">Lintas 34 Provinsi di Indonesia</span>
        </div>
      </div>

      {/* 3. Five Chart Tabs Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 bg-gray-100 rounded-2xl overflow-x-auto border border-gray-200/80 scrollbar-none">
        <button
          onClick={() => setActiveTab('pie')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'pie'
              ? 'bg-white text-red-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
          }`}
        >
          <PieIcon className="w-4 h-4 text-red-600" />
          <span>Diagram Lingkaran (Pie)</span>
        </button>

        <button
          onClick={() => setActiveTab('bar')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'bar'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <span>Grafik Batang (Column)</span>
        </button>

        <button
          onClick={() => setActiveTab('area')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'area'
              ? 'bg-white text-emerald-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span>Grafik Area (Tren Kumulatif)</span>
        </button>

        <button
          onClick={() => setActiveTab('radar')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'radar'
              ? 'bg-white text-purple-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
          }`}
        >
          <Target className="w-4 h-4 text-purple-600" />
          <span>Grafik Radar (Kapabilitas)</span>
        </button>

        <button
          onClick={() => setActiveTab('map')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'map'
              ? 'bg-white text-amber-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
          }`}
        >
          <MapPin className="w-4 h-4 text-amber-600" />
          <span>Grafik Peta (Choropleth)</span>
        </button>
      </div>

      {/* 4. Chart Views Container */}
      <div className="bg-gray-50/80 rounded-3xl border border-gray-200 p-5 sm:p-8 relative min-h-[460px] flex flex-col justify-between">
        
        {/* ========================================================================= */}
        {/* TAB 1: DIAGRAM LINGKARAN (PIE / DONUT CHART)                              */}
        {/* ========================================================================= */}
        {activeTab === 'pie' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-black text-gray-900 text-lg sm:text-xl">
                  Komposisi Jenis Pelayanan & Pengobatan Medis
                </h3>
                <p className="text-xs text-gray-500">
                  Total {fmt(totalCategoryPatients)} pasien terlayani berdasar kelompok tindakan medis utama
                </p>
              </div>
              <div className="text-xs font-bold text-gray-500 bg-white px-3 py-1 rounded-xl border border-gray-200 shrink-0">
                Arahkan kursor / klik untuk rincian
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Interactive Donut SVG */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
                <div className="relative w-[340px] h-[340px]">
                  <svg viewBox="0 0 340 340" className="w-full h-full transform transition-transform">
                    {pieSlices.map((slice) => {
                      const isHovered = hoveredCategory?.id === slice.id;
                      return (
                        <path
                          key={slice.id}
                          d={slice.d}
                          fill={isHovered ? slice.hoverColor : slice.color}
                          className="transition-all duration-300 cursor-pointer stroke-white stroke-[2px]"
                          style={{
                            transform: isHovered ? 'scale(1.04)' : 'scale(1)',
                            transformOrigin: '170px 170px',
                            filter: isHovered ? 'drop-shadow(0 10px 15px rgba(0,0,0,0.2))' : 'none'
                          }}
                          onMouseEnter={() => setHoveredCategory(slice)}
                          onMouseLeave={() => setHoveredCategory(null)}
                          onClick={() => setHoveredCategory(slice)}
                        />
                      );
                    })}
                  </svg>

                  {/* Center Donut Hole Content */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
                    {hoveredCategory ? (
                      <div className="space-y-0.5 animate-in zoom-in-95 duration-150">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                          {hoveredCategory.label}
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-gray-900">
                          {fmt(hoveredCategory.count)}
                        </div>
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-black text-white" style={{ backgroundColor: hoveredCategory.color }}>
                          {hoveredCategory.percentage}%
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Pasien</span>
                        <div className="text-xl sm:text-2xl font-black text-gray-900">
                          {fmt(totalCategoryPatients)}
                        </div>
                        <span className="text-[10px] text-gray-500 font-medium">100% Layanan Medis</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Legend & Details Panel */}
              <div className="lg:col-span-6 space-y-3">
                {BAKSOS_CATEGORIES_DATA.map((cat) => {
                  const isHovered = hoveredCategory?.id === cat.id;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setHoveredCategory(cat)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() => setHoveredCategory(cat)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isHovered
                          ? 'bg-white border-red-300 shadow-md transform -translate-y-0.5'
                          : 'bg-white/80 border-gray-200/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                            {cat.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-xs sm:text-sm text-gray-900">
                            {fmt(cat.count)}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-gray-100 text-gray-700 min-w-[48px] text-right">
                            {cat.percentage}%
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1 pl-6 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: GRAFIK BATANG (COLUMN / BAR CHART)                                 */}
        {/* ========================================================================= */}
        {activeTab === 'bar' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-black text-gray-900 text-lg sm:text-xl">
                  {barMetricMode === 'yearly'
                    ? 'Distribusi Jumlah Pasien per Tahun (1999 - 2026)'
                    : 'Perbandingan Volume Pasien per Kategori Layanan'}
                </h3>
                <p className="text-xs text-gray-500">
                  {barMetricMode === 'yearly'
                    ? 'Fluktuasi volume pasien sesuai momen kegiatan akbar (Waisak, HUT TNI, HUT Polri, & Pasca Bencana)'
                    : 'Komparasi beban pelayanan medis gratis WALUBI'}
                </p>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shrink-0 text-xs">
                <button
                  onClick={() => setBarMetricMode('yearly')}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    barMetricMode === 'yearly' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Tren Tahunan
                </button>
                <button
                  onClick={() => setBarMetricMode('category')}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    barMetricMode === 'category' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Kategori Layanan
                </button>
              </div>
            </div>

            {barMetricMode === 'yearly' ? (
              <div className="space-y-4">
                {/* Responsive SVG Column Chart */}
                <div className="relative overflow-x-auto pb-2">
                  <div className="min-w-[760px] h-[300px] flex items-end gap-1.5 px-4 pt-8 pb-6 border-b border-l border-gray-300 bg-white rounded-2xl relative shadow-xs">
                    {/* Y-Axis Grid Lines */}
                    {[0, 10000, 20000, 30000, 40000, 50000].map((val) => {
                      const bottomPct = (val / 55000) * 100;
                      return (
                        <div
                          key={val}
                          className="absolute left-0 right-0 border-b border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-mono pointer-events-none px-2"
                          style={{ bottom: `${bottomPct}%` }}
                        >
                          <span>{val > 0 ? `${val / 1000}k` : '0'}</span>
                        </div>
                      );
                    })}

                    {/* Columns */}
                    {yearlyData.map((d) => {
                      const heightPct = Math.max(6, (d.patients / Math.max(55000, maxYearlyPatient)) * 100);
                      const isHovered = hoveredYear?.year === d.year;
                      const isMilestone = d.patients >= 20000;

                      return (
                        <div
                          key={d.year}
                          className="flex-1 flex flex-col items-center justify-end h-full relative group cursor-pointer"
                          onMouseEnter={() => setHoveredYear(d)}
                          onMouseLeave={() => setHoveredYear(null)}
                        >
                          {/* Tooltip on Hover */}
                          {isHovered && (
                            <div className="absolute -top-16 z-30 px-3 py-1.5 rounded-xl bg-slate-950 text-white text-[11px] font-bold shadow-xl whitespace-nowrap animate-in fade-in duration-150 text-center pointer-events-none">
                              <span className="text-amber-400">Tahun {d.year}</span>
                              <div className="text-white text-xs">{fmt(d.patients)} Pasien</div>
                            </div>
                          )}

                          {/* Bar Fill */}
                          <div
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              isHovered
                                ? 'bg-red-600 shadow-md scale-y-105 origin-bottom'
                                : isMilestone
                                ? 'bg-gradient-to-t from-blue-700 to-blue-500'
                                : 'bg-gradient-to-t from-slate-400 to-slate-300 hover:from-blue-600 hover:to-blue-400'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />

                          {/* X-axis Label */}
                          <span className={`text-[10px] font-mono mt-2 transition-colors ${
                            isHovered ? 'text-red-600 font-bold' : isMilestone ? 'text-blue-700 font-bold' : 'text-gray-400'
                          }`}>
                            '{d.year.toString().slice(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detail Box under Chart */}
                {hoveredYear ? (
                  <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                    <div>
                      <span className="font-bold uppercase tracking-wider text-blue-800 text-[10px]">
                        Rincian Misi Baksos Tahun {hoveredYear.year}
                      </span>
                      <h4 className="font-extrabold text-sm sm:text-base text-gray-900 mt-0.5">
                        {fmt(hoveredYear.patients)} Pasien Terlayani ({hoveredYear.events} Aksi Lapangan)
                      </h4>
                      <p className="text-gray-600 mt-0.5">
                        Fokus Lokasi: {hoveredYear.highlight}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-gray-500 block">Akumulatif s/d Tahun Ini</span>
                      <span className="font-black text-base text-blue-700 font-mono">
                        {fmt(hoveredYear.cumulative)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-500 flex items-center gap-2">
                    <Info className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>Arahkan kursor pada batang tahun untuk melihat lokasi misi dan momen kegiatan historis.</span>
                  </div>
                )}
              </div>
            ) : (
              /* Kategori Bar View */
              <div className="space-y-3">
                {BAKSOS_CATEGORIES_DATA.map((cat) => {
                  const widthPct = (cat.count / 280000) * 100;
                  return (
                    <div key={cat.id} className="p-3 bg-white rounded-2xl border border-gray-200 space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                        <span className="text-gray-900">{cat.label}</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-gray-900">{fmt(cat.count)}</span>
                          <span className="text-gray-400 text-xs">({cat.percentage}%)</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${widthPct}%`, backgroundColor: cat.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: GRAFIK AREA (AREA CHART - KUMULATIF)                               */}
        {/* ========================================================================= */}
        {activeTab === 'area' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-black text-gray-900 text-lg sm:text-xl">
                  Kurva Pertumbuhan Akumulatif Pasien Terlayani (1999 - 2026)
                </h3>
                <p className="text-xs text-gray-500">
                  Grafik area menunjukkan lonjakan jangkauan kemanusiaan yang menembus {fmt(totalPatientsFromData)}+ jiwa
                </p>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 shrink-0">
                Pencapaian: {fmt(totalPatientsFromData)} Pasien
              </div>
            </div>

            {/* SVG Area Chart */}
            <div className="relative overflow-x-auto bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
              <div className="min-w-[740px]">
                <svg
                  viewBox={`0 0 ${areaChartPoints.width} ${areaChartPoints.height}`}
                  className="w-full h-[280px] overflow-visible"
                >
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" stopOpacity="0.45" />
                      <stop offset="65%" stopColor="#10b981" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[0, 100000, 200000, 300000, 400000, 500000].map((val) => {
                    const scaleMax = Math.max(460000, Math.ceil(areaChartPoints.maxCumulative / 50000) * 50000);
                    if (val > scaleMax) return null;
                    const y = areaChartPoints.baselineY - (val / scaleMax) * areaChartPoints.innerH;
                    return (
                      <g key={val}>
                        <line
                          x1={areaChartPoints.paddingLeft}
                          y1={y}
                          x2={areaChartPoints.width - 30}
                          y2={y}
                          stroke="#f1f5f9"
                          strokeWidth="1.5"
                        />
                        <text
                          x={areaChartPoints.paddingLeft - 10}
                          y={y + 4}
                          fill="#94a3b8"
                          fontSize="10"
                          fontFamily="monospace"
                          textAnchor="end"
                        >
                          {val > 0 ? `${val / 1000}k` : '0'}
                        </text>
                      </g>
                    );
                  })}

                  {/* Filled Area */}
                  <path d={areaChartPoints.areaD} fill="url(#areaGradient)" />

                  {/* Main Line Stroke */}
                  <path
                    d={areaChartPoints.pathD}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data Points on Line */}
                  {areaChartPoints.coords.map((pt) => {
                    const isHovered = hoveredYear?.year === pt.year;
                    const isMilestone = [1999, 2005, 2011, 2016, 2023, 2026].includes(pt.year);

                    return (
                      <g
                        key={pt.year}
                        className="cursor-pointer group"
                        onMouseEnter={() => setHoveredYear(pt)}
                        onMouseLeave={() => setHoveredYear(null)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 7 : isMilestone ? 5 : 3.5}
                          fill={isHovered ? '#dc2626' : isMilestone ? '#059669' : '#ffffff'}
                          stroke={isHovered ? '#ffffff' : '#059669'}
                          strokeWidth={isHovered ? 2.5 : 2}
                          className="transition-all duration-200"
                        />

                        {isMilestone && (
                          <text
                            x={pt.x}
                            y={areaChartPoints.baselineY + 18}
                            fill="#64748b"
                            fontSize="10"
                            fontFamily="monospace"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {pt.year}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Hover tooltip or Milestone timeline */}
            {hoveredYear ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                <div>
                  <span className="font-bold uppercase tracking-wider text-emerald-800 text-[10px]">
                    Milestone Kumulatif Tahun {hoveredYear.year}
                  </span>
                  <h4 className="font-extrabold text-base text-gray-900">
                    Total {fmt(hoveredYear.cumulative)} Pasien Telah Dilayani
                  </h4>
                  <p className="text-gray-600 mt-0.5">
                    +{fmt(hoveredYear.patients)} pasien ditambahkan dari aksi: {hoveredYear.highlight}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold text-xs">
                    Tahun {hoveredYear.year}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-500 flex items-center gap-2">
                <Info className="w-4 h-4 text-gray-400 shrink-0" />
                <span>Arahkan kursor ke titik-titik pada grafik untuk melihat milestone akumulasi jumlah pasien.</span>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: GRAFIK RADAR (RADAR CHART - KAPABILITAS LAYANAN)                   */}
        {/* ========================================================================= */}
        {activeTab === 'radar' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-black text-gray-900 text-lg sm:text-xl">
                  Diagram Radar Spektrum Kapabilitas Layanan Medis
                </h3>
                <p className="text-xs text-gray-500">
                  Pemetaan 6 dimensi utama kesiapan dan kapasitas baksos WALUBI di lapangan
                </p>
              </div>
              <div className="text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-xl shrink-0">
                Multi-Disiplin Medis Terpadu
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Radar SVG */}
              <div className="lg:col-span-7 flex items-center justify-center">
                <div className="relative w-[350px] h-[350px]">
                  <svg viewBox="0 0 350 350" className="w-full h-full overflow-visible">
                    {/* Grid Rings */}
                    {radarGeometry.gridLevels.map((poly, idx) => (
                      <polygon
                        key={idx}
                        points={poly}
                        fill={idx === 4 ? '#faf5ff' : 'none'}
                        stroke="#e2e8f0"
                        strokeWidth="1.2"
                        strokeDasharray={idx === 4 ? 'none' : '3,3'}
                      />
                    ))}

                    {/* Radial Axes */}
                    {radarGeometry.axes.map((ax, idx) => (
                      <g key={idx}>
                        <line
                          x1={ax.x1}
                          y1={ax.y1}
                          x2={ax.x2}
                          y2={ax.y2}
                          stroke="#cbd5e1"
                          strokeWidth="1.2"
                        />
                        <text
                          x={ax.labelX}
                          y={ax.labelY}
                          fill="#334155"
                          fontSize="10"
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="select-none"
                        >
                          {ax.dimension}
                        </text>
                      </g>
                    ))}

                    {/* Radar Data Polygon */}
                    <polygon
                      points={radarGeometry.dataPolygon}
                      fill="rgba(147, 51, 234, 0.22)"
                      stroke="#9333ea"
                      strokeWidth="2.5"
                    />

                    {/* Points on Vertices */}
                    {radarGeometry.axes.map((ax, idx) => {
                      const isHovered = hoveredRadarPoint?.dimension === ax.dimension;
                      return (
                        <g
                          key={idx}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredRadarPoint(ax)}
                          onMouseLeave={() => setHoveredRadarPoint(null)}
                        >
                          <circle
                            cx={ax.pointX}
                            cy={ax.pointY}
                            r={isHovered ? 7 : 5}
                            fill={isHovered ? '#dc2626' : '#9333ea'}
                            stroke="#ffffff"
                            strokeWidth="2"
                            className="transition-all duration-200 shadow-md"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Radar Explanation Cards */}
              <div className="lg:col-span-5 space-y-2.5">
                <span className="text-[11px] font-black uppercase text-gray-400 tracking-wider block">
                  Indeks Kapasitas 6 Dimensi Medis
                </span>
                {BAKSOS_RADAR_DATA.map((item) => {
                  const isHovered = hoveredRadarPoint?.dimension === item.dimension;
                  return (
                    <div
                      key={item.dimension}
                      onMouseEnter={() => setHoveredRadarPoint(item)}
                      onMouseLeave={() => setHoveredRadarPoint(null)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isHovered
                          ? 'bg-purple-50 border-purple-300 shadow-sm'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-gray-900">{item.dimension}</span>
                        <span className="text-purple-700 font-mono">{item.note}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 mt-2 overflow-hidden">
                        <div
                          className="h-full bg-purple-600 rounded-full transition-all duration-500"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: GRAFIK PETA (CHOROPLETH MAP CHART)                                 */}
        {/* ========================================================================= */}
        {activeTab === 'map' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
              <div>
                <h3 className="font-black text-gray-900 text-lg sm:text-xl">
                  Peta Sebaran Pelayanan Bakti Sosial di Nusantara
                </h3>
                <p className="text-xs text-gray-500">
                  Klik pulau / zona wilayah untuk melihat rekam jejak kota dan aksi lapangan
                </p>
              </div>
              <div className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl shrink-0">
                Sabang sampai Merauke
              </div>
            </div>

            {/* Interactive SVG Nusantara Map Layout */}
            <div className="bg-slate-950 rounded-2xl p-4 sm:p-6 text-white space-y-4 shadow-xl border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-400 font-medium">Tingkat Konsentrasi Pasien:</span>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#b91c1c]"></span> &gt;100k (Episentrum)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#ea580c]"></span> 25k - 100k</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#10b981]"></span> 10k - 25k</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#06b6d4]"></span> &lt;10k</span>
                </div>
              </div>

              {/* Simplified Stylized Map Canvas */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {BAKSOS_MAP_REGIONS.map((region) => {
                  const isSelected = selectedRegion.id === region.id;
                  return (
                    <button
                      key={region.id}
                      onClick={() => setSelectedRegion(region)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-800 border-amber-400 shadow-lg scale-102'
                          : 'bg-slate-900/80 border-slate-700/80 hover:bg-slate-800/80 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: region.color }}
                        />
                        <span className="font-mono text-xs font-bold text-amber-300">
                          {region.percentage}%
                        </span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-white line-clamp-1">
                        {region.name}
                      </h4>
                      <p className="font-black text-sm sm:text-base text-slate-100 mt-1 font-mono">
                        {fmt(region.patients)} <span className="text-[10px] text-slate-400 font-normal">Pasien</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Selected Region Detail Drawer */}
              {selectedRegion && (
                <div className="mt-4 p-5 rounded-2xl bg-slate-900 border border-slate-700 space-y-3 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: selectedRegion.color }} />
                      <h4 className="font-black text-base text-white">{selectedRegion.name}</h4>
                    </div>
                    <span className="font-mono text-xs font-black text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800/40">
                      Total {fmt(selectedRegion.patients)} Pasien ({selectedRegion.percentage}%)
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedRegion.description}
                  </p>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">
                      Titik Misi & Kota yang Pernah Dijangkau:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRegion.cities.map((city, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1"
                        >
                          <MapPin className="w-3 h-3 text-red-400" />
                          <span>{city}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* 5. Tabel Pencarian Data Historis Baksos (History Baksos) */}
      <div className="space-y-4 pt-4 border-t border-gray-100">
        
        {/* Toast Notifikasi Aksi */}
        {recordToast && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between gap-3 animate-in fade-in duration-200 shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{recordToast}</span>
            </div>
            <button
              onClick={() => setRecordToast('')}
              className="p-1 text-emerald-600 hover:text-emerald-800 rounded-lg cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-red-600" />
              <span>History Baksos Tahun ({startYear} - {endYear})</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Menampilkan {filteredTableData.length} catatan tahunan dari rekam kegiatan baksos resmi WALUBI (otomatis terhubung ke visualisasi grafik)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Tombol Tambah Data Kegiatan Baksos (Hanya Tampil untuk Admin) */}
            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenAddRecord}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition hover:scale-102 active:scale-95 cursor-pointer"
                title="Tambah kegiatan baksos tahun baru untuk langsung ditampilkan ke grafik"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Data Kegiatan Baksos</span>
              </button>
            )}

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari tahun, kota, atau momen..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200 max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-100 text-gray-700 font-bold uppercase text-[10px] sticky top-0 z-10 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Tahun</th>
                <th className="px-4 py-3 text-right">Pasien Tahunan</th>
                <th className="px-4 py-3 text-right">Pasien Kumulatif</th>
                <th className="px-4 py-3 text-center">Jumlah Aksi</th>
                <th className="px-4 py-3">Momen & Lokasi Aksi Baksos</th>
                {isAdmin && <th className="px-4 py-3 text-center">Aksi / Kelola</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredTableData.map((row) => (
                <tr key={row.year} className="hover:bg-blue-50/40 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-gray-900">
                    {row.year}
                  </td>
                  <td className="px-4 py-3 font-mono font-black text-red-600 text-right">
                    {fmt(row.patients)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-gray-700 text-right">
                    {fmt(row.cumulative)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 text-[10px] font-bold">
                      {row.events} Lokasi
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-md font-medium leading-relaxed">
                    {row.highlight}
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditRecord(row)}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title={`Edit data baksos tahun ${row.year}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(row.year)}
                          className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title={`Hapus catatan tahun ${row.year}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Popup: Tambah / Edit Data Kegiatan Baksos (Hanya untuk Admin) */}
      {isAdmin && isRecordModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-gradient-to-r from-zinc-900 to-zinc-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-red-500" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  {editingRecordYear ? `Edit Data Baksos Tahun ${editingRecordYear}` : 'Tambah Data Kegiatan Baksos'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRecordModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModalRecord} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-red-50/70 border border-red-200 rounded-xl text-red-900 text-[11px] leading-relaxed">
                Data baru yang dimasukkan akan <strong>langsung menghitung akumulasi pasien kumulatif</strong> secara otomatis dan terhubung ke 5 grafik visualisasi data baksos.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Tahun Kegiatan
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 2027"
                    disabled={Boolean(editingRecordYear)}
                    value={modalYear}
                    onChange={(e) => setModalYear(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border font-mono font-bold text-xs ${
                      editingRecordYear ? 'bg-gray-100 text-gray-500 border-gray-300' : 'bg-gray-50 border-gray-200 focus:bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Pasien Terlayani
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 15000"
                    value={modalPatients}
                    onChange={(e) => setModalPatients(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white font-mono font-bold text-red-600 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Titik Aksi / Lokasi
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Contoh: 3"
                    value={modalEvents}
                    onChange={(e) => setModalEvents(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white font-mono font-bold text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Momen & Lokasi Aksi Baksos
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Contoh: Waisak 2571 Borobudur (Pengobatan Umum, Katarak, Gigi Massal), RS SuciParamita Balaraja, Jelajah Baksos NTT"
                  value={modalHighlight}
                  onChange={(e) => setModalHighlight(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-xs leading-relaxed"
                />
              </div>

              <div className="pt-2 border-t border-gray-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingRecordYear ? 'Perbarui Data Tahun' : 'Simpan Data Baksos'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}
