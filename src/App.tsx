import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MONTHLY_DATA, MonthDataset } from './data/revenueData';
import { MonthTab, DisplayUnit, UIStyle } from './types';
import { KPISummary } from './components/KPISummary';
import { CostChart } from './components/CostChart';
import { RevenueChart } from './components/RevenueChart';
import { RegionDataChart } from './components/RegionDataChart';
import { ServiceDataChart } from './components/ServiceDataChart';
import { DailyDataChart } from './components/DailyDataChart';
import { CombinedChart } from './components/CombinedChart';
import { VietKieuChart } from './components/VietKieuChart';
import { RegionalDetailTable } from './components/RegionalDetailTable';
import { SixMonthOverview } from './components/SixMonthOverview';
import { SheetStatusBanner } from './components/SheetStatusBanner';
import { MonthNavigation } from './components/MonthNavigation';
import { QuarterSummaryBanner } from './components/QuarterSummaryBanner';
import { CustomRangeBanner } from './components/CustomRangeBanner';
import { WallpaperBackdrop } from './components/WallpaperBackdrop';
import {
  isQuarterTab,
  getQuarterDataset,
  QuarterId,
  isCustomRange,
  parseCustomRange,
  getCustomRangeDataset,
} from './utils/quarterAggregator';
import {
  WALLPAPER_PRESETS,
  WallpaperId,
  getStoredWallpaperId,
  saveWallpaperId,
  getStoredWallpaperOpacity,
  saveWallpaperOpacity,
  getStoredWallpaperBlur,
  saveWallpaperBlur,
  getStoredCustomWallpaper,
  saveCustomWallpaper,
  compressWallpaperFile,
  dispatchWallpaperChanged,
} from './utils/wallpaperManager';
import {
  TrendingUp,
  DollarSign,
  Sun,
  Moon,
  Zap,
  Layers,
  Image as ImageIcon,
  Check,
  Upload,
} from 'lucide-react';
import {
  fetchGoogleSheetData,
  DEFAULT_SHEET_URL,
  DailyRecord,
} from './services/googleSheetsService';
import { getCurrentVietnamMonth } from './utils/formatters';

export default function App() {
  const currentCalendarMonth = Math.min(getCurrentVietnamMonth(), 12);
  const defaultCurrentMonth = currentCalendarMonth >= 1 && currentCalendarMonth <= 12 ? currentCalendarMonth : 12;

  const [activeTab, setActiveTab] = useState<MonthTab>(() => {
    try {
      const savedAnchor = localStorage.getItem('revenue_app_month_cal_anchor');
      const saved = localStorage.getItem('revenue_app_month_tab');
      if (saved && savedAnchor === String(currentCalendarMonth)) {
        if (saved === 'overview' || saved === 'q1' || saved === 'q2' || saved === 'q3' || saved === 'q4') return saved as MonthTab;
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 1 && parsed <= 12) return parsed as MonthTab;
      }
    } catch {}
    return currentCalendarMonth as MonthTab;
  });

  const handleSelectMonthTab = (tab: MonthTab) => {
    setActiveTab(tab);
    try {
      localStorage.setItem('revenue_app_month_tab', String(tab));
      localStorage.setItem('revenue_app_month_cal_anchor', String(Math.min(getCurrentVietnamMonth(), 12)));
    } catch {}
  };

  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>('full');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('revenue_app_theme_mode') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [uiStyle, setUiStyle] = useState<UIStyle>(() => {
    try {
      return localStorage.getItem('dashboard_ui_style') === 'classic' ? 'classic' : 'glassy';
    } catch {
      return 'glassy';
    }
  });

  useEffect(() => {
    if (themeMode === 'light') {
      document.documentElement.classList.add('theme-light');
      document.documentElement.classList.remove('theme-dark', 'dark');
      document.body.classList.add('theme-light');
      document.body.classList.remove('theme-dark', 'dark');
    } else {
      document.documentElement.classList.remove('theme-light');
      document.documentElement.classList.add('theme-dark', 'dark');
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark', 'dark');
    }
    try {
      localStorage.setItem('revenue_app_theme_mode', themeMode);
    } catch {}
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-style', uiStyle);
    document.body.setAttribute('data-ui-style', uiStyle);
    if (uiStyle === 'glassy') {
      document.documentElement.classList.add('ui-glassy-v2');
      document.body.classList.add('ui-glassy-v2');
    } else {
      document.documentElement.classList.remove('ui-glassy-v2');
      document.body.classList.remove('ui-glassy-v2');
    }
    try {
      localStorage.setItem('dashboard_ui_style', uiStyle);
    } catch {}
  }, [uiStyle]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleUIStyle = () => {
    setUiStyle((prev) => (prev === 'glassy' ? 'classic' : 'glassy'));
  };

  // Wallpaper Selector State
  const [isWallpaperOpen, setIsWallpaperOpen] = useState(false);
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>(() => getStoredWallpaperId());
  const [wallpaperOpacity, setWallpaperOpacity] = useState<number>(() => getStoredWallpaperOpacity());
  const [wallpaperBlur, setWallpaperBlur] = useState<number>(() => getStoredWallpaperBlur());
  const [customWallpaperSrc, setCustomWallpaperSrc] = useState<string | null>(() =>
    getStoredCustomWallpaper()
  );
  const [wallpaperUploadError, setWallpaperUploadError] = useState<string | null>(null);
  const wallpaperDropdownRef = useRef<HTMLDivElement>(null);
  const wallpaperInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        wallpaperDropdownRef.current &&
        !wallpaperDropdownRef.current.contains(e.target as Node)
      ) {
        setIsWallpaperOpen(false);
      }
    };
    if (isWallpaperOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isWallpaperOpen]);

  const handleSelectWallpaper = (id: WallpaperId) => {
    setWallpaperUploadError(null);
    setWallpaperId(id);
    saveWallpaperId(id);
    if (uiStyle !== 'glassy' && id !== 'none') {
      setUiStyle('glassy');
    }
    const matchedPreset = WALLPAPER_PRESETS.find((p) => p.id === id);
    if (matchedPreset && matchedPreset.mode !== themeMode) {
      setThemeMode(matchedPreset.mode);
    }
    dispatchWallpaperChanged();
  };

  const handleWallpaperOpacityChange = (val: number) => {
    setWallpaperOpacity(val);
    saveWallpaperOpacity(val);
    dispatchWallpaperChanged();
  };

  const handleWallpaperBlurChange = (val: number) => {
    setWallpaperBlur(val);
    saveWallpaperBlur(val);
    dispatchWallpaperChanged();
  };

  const handleUploadCustomWallpaper = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setWallpaperUploadError(null);
    try {
      const compressed = await compressWallpaperFile(file);
      const ok = saveCustomWallpaper(compressed);
      if (!ok) {
        setWallpaperUploadError('Ảnh quá lớn, vui lòng chọn ảnh nhẹ hơn.');
        return;
      }
      setCustomWallpaperSrc(compressed);
      setWallpaperId('custom');
      saveWallpaperId('custom');
      if (uiStyle !== 'glassy') {
        setUiStyle('glassy');
      }
      dispatchWallpaperChanged();
    } catch {
      setWallpaperUploadError('Không thể đọc ảnh, vui lòng thử file JPG/PNG khác.');
    }
  };

  // Google Sheet live synchronization state
  const [sheetUrl, setSheetUrl] = useState<string>(DEFAULT_SHEET_URL);
  const [monthlyDatasets, setMonthlyDatasets] = useState<MonthDataset[]>(() => MONTHLY_DATA);
  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);

  // Filters
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string | null>(null);
  const [selectedServiceFilter, setSelectedServiceFilter] = useState<string | null>(null);

  const loadSheetData = useCallback(async (url: string = sheetUrl) => {
    setIsFetching(true);
    const result = await fetchGoogleSheetData(url);
    if (result.monthlyData && result.monthlyData.length > 0) {
      setMonthlyDatasets(result.monthlyData);
    }
    setDailyRecords(result.dailyData);
    setLastUpdated(result.lastUpdated);
    setIsLive(result.isLive);
    setIsFetching(false);
  }, [sheetUrl]);

  useEffect(() => {
    document.title = "Báo Cáo Doanh Thu - Tâm Đức Smile";
    loadSheetData(sheetUrl);
  }, [sheetUrl, loadSheetData]);

  // Periodic Auto Refresh every 30 seconds
  useEffect(() => {
    if (!autoRefreshEnabled) return;
    const interval = setInterval(() => {
      loadSheetData(sheetUrl);
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefreshEnabled, sheetUrl, loadSheetData]);

  const isQuarter = isQuarterTab(activeTab);
  const isRange = isCustomRange(activeTab);
  const customMonths = useMemo(() => {
    return isRange ? parseCustomRange(activeTab) || [] : [];
  }, [isRange, activeTab]);

  const currentDataset: MonthDataset = useMemo(() => {
    if (isQuarterTab(activeTab)) {
      return getQuarterDataset(activeTab, monthlyDatasets);
    }
    if (isCustomRange(activeTab)) {
      const months = parseCustomRange(activeTab) || [];
      if (months.length > 0) {
        return getCustomRangeDataset(months, monthlyDatasets);
      }
    }
    const monthNum = typeof activeTab === 'number' ? activeTab : defaultCurrentMonth;
    return monthlyDatasets.find((m) => m.month === monthNum) || monthlyDatasets[0] || MONTHLY_DATA[0];
  }, [activeTab, monthlyDatasets, defaultCurrentMonth]);

  const currentMonthNum = typeof activeTab === 'number' ? activeTab : defaultCurrentMonth;

  return (
    <div id="dashboard-root-container" className="relative min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-blue-500 selection:text-white flex flex-col">
      {uiStyle === 'glassy' && <WallpaperBackdrop effectiveTheme={themeMode} />}
      {/* Top Header */}
      <header className="bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-[1650px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-1.5">
          <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/40">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>Tâm Đức Smile</span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-400/30 font-semibold hidden sm:inline-block">
                  Báo Cáo Doanh Thu
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Phân Tích Doanh Thu &amp; Chi Phí (VAT) Theo Khu Vực &amp; Dịch Vụ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Unit Selector */}
            <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700/80">
              <span className="text-xs text-slate-400 px-1 font-medium hidden sm:flex items-center">
                <DollarSign className="w-3.5 h-3.5" />
              </span>
              <button
                onClick={() => setDisplayUnit('full')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  displayUnit === 'full' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                VNĐ
              </button>
              <button
                onClick={() => setDisplayUnit('million')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  displayUnit === 'million' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Triệu
              </button>
              <button
                onClick={() => setDisplayUnit('billion')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  displayUnit === 'billion' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Tỷ
              </button>
            </div>

            {/* UI Style Toggle Button (Glassy v2 <-> Classic) */}
            <button
              onClick={toggleUIStyle}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                uiStyle === 'glassy'
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 shadow-sm'
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
              title={
                uiStyle === 'glassy'
                  ? 'Đang bật giao diện Glassy Dashboard v2 (Bấm để về giao diện Chuẩn Gốc)'
                  : 'Đang dùng giao diện Chuẩn Gốc (Bấm để bật Glassy Dashboard v2)'
              }
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{uiStyle === 'glassy' ? 'Glassy v2' : 'Chuẩn'}</span>
            </button>

            {/* Wallpaper Picker Popover */}
            <div className="relative" ref={wallpaperDropdownRef}>
              <button
                type="button"
                onClick={() => setIsWallpaperOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  wallpaperId !== 'none'
                    ? 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300 hover:bg-indigo-500/25 shadow-sm'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
                title="Đổi ảnh nền Sóng Thủy Tinh & Lụa 3D hoặc tải ảnh riêng"
              >
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden md:inline">Ảnh Nền</span>
              </button>

              {isWallpaperOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl bg-slate-900/98 backdrop-blur-xl border border-slate-700 shadow-2xl p-3 z-50 text-slate-100 month-nav-popover space-y-3">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                      Bộ Sưu Tập Ảnh Nền
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectWallpaper('auto')}
                      className={`text-[10px] px-2 py-0.5 rounded-md border font-semibold transition-all cursor-pointer ${
                        wallpaperId === 'auto'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                          : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      Tự động Sáng/Tối
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-[215px] overflow-y-auto pr-0.5 no-scrollbar">
                    {WALLPAPER_PRESETS.map((preset) => {
                      const isSelected = wallpaperId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectWallpaper(preset.id)}
                          className={`group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg'
                              : 'border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          <div className="relative h-16 w-full overflow-hidden bg-slate-950">
                            <img
                              src={preset.src}
                              alt={preset.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div
                              className="absolute inset-0 pointer-events-none"
                              style={{ background: 'linear-gradient(to top, rgba(2, 6, 23, 0.45) 0%, transparent 60%)' }}
                            />
                            <span
                              className={`absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                preset.mode === 'light'
                                  ? 'bg-white/85 text-slate-900'
                                  : 'bg-slate-900/85 text-cyan-300 border border-cyan-500/30'
                              }`}
                            >
                              {preset.mode === 'light' ? 'Sáng' : 'Tối'}
                            </span>
                            {isSelected && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-cyan-500 text-white flex items-center justify-center shadow">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <div className="p-1.5 bg-slate-950/90">
                            <div className="text-[11px] font-bold text-slate-100 truncate">
                              {preset.name}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      ref={wallpaperInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadCustomWallpaper}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => wallpaperInputRef.current?.click()}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        wallpaperId === 'custom' && customWallpaperSrc
                          ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Tải ảnh từ máy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectWallpaper('none')}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        wallpaperId === 'none'
                          ? 'bg-slate-800 border-slate-600 text-white'
                          : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span>Không dùng ảnh</span>
                    </button>
                  </div>

                  {wallpaperUploadError && (
                    <p className="text-[10px] text-rose-400 px-1">{wallpaperUploadError}</p>
                  )}

                  {wallpaperId !== 'none' && (
                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-300">Độ rõ ảnh nền</span>
                          <span className="font-mono text-cyan-300 font-bold">{wallpaperOpacity}%</span>
                        </div>
                        <input
                          type="range"
                          min={25}
                          max={100}
                          step={1}
                          value={wallpaperOpacity}
                          onChange={(e) => handleWallpaperOpacityChange(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-300">Làm mờ hậu cảnh</span>
                          <span className="font-mono text-cyan-300 font-bold">{wallpaperBlur}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={16}
                          step={1}
                          value={wallpaperBlur}
                          onChange={(e) => handleWallpaperBlurChange(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-colors cursor-pointer"
              title={themeMode === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-400" />}
            </button>
          </div>
          </div>

          {/* Month Navigation Tabs (đứng im cố định cùng header khi cuộn) */}
          <MonthNavigation
            activeTab={activeTab}
            onSelectTab={handleSelectMonthTab}
            monthlyData={monthlyDatasets}
            displayUnit={displayUnit}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-[1650px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Live Sheet Status Banner */}
        <SheetStatusBanner
          isLive={isLive}
          isFetching={isFetching}
          lastUpdated={lastUpdated}
          sheetUrl={sheetUrl}
          onRefresh={() => loadSheetData(sheetUrl)}
          onUpdateSheetUrl={(newUrl) => {
            setSheetUrl(newUrl);
            loadSheetData(newUrl);
          }}
          autoRefreshEnabled={autoRefreshEnabled}
          onToggleAutoRefresh={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
          userRole="admin"
        />

        {activeTab === 'overview' ? (
          <SixMonthOverview
            displayUnit={displayUnit}
            monthlyData={monthlyDatasets}
            dailyRecords={dailyRecords}
          />
        ) : currentDataset ? (
          <div className="space-y-6">
            {/* Quarter Banner */}
            {isQuarter && (
              <QuarterSummaryBanner
                quarterId={activeTab as QuarterId}
                monthlyData={monthlyDatasets}
                displayUnit={displayUnit}
                onSelectTab={handleSelectMonthTab}
              />
            )}

            {/* Custom Range Banner */}
            {isRange && customMonths.length > 0 && (
              <CustomRangeBanner
                months={customMonths}
                monthlyData={monthlyDatasets}
                displayUnit={displayUnit}
                onSelectTab={handleSelectMonthTab}
              />
            )}

            {/* Top KPI Summary */}
            <KPISummary
              monthData={currentDataset}
              displayUnit={displayUnit}
            />

            {/* Grid 1: Cost & Revenue by Region */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CostChart
                regions={currentDataset.regions}
                monthLabel={currentDataset.label}
                displayUnit={displayUnit}
              />
              <RevenueChart
                regions={currentDataset.regions}
                monthLabel={currentDataset.label}
                displayUnit={displayUnit}
              />
            </div>

            {/* Grid 2: Data by Region & Data by Service */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RegionDataChart
                regions={currentDataset.regions}
                monthLabel={currentDataset.label}
              />
              <ServiceDataChart
                regions={currentDataset.regions}
                monthLabel={currentDataset.label}
                displayUnit={displayUnit}
                selectedService={selectedServiceFilter}
                onSelectService={setSelectedServiceFilter}
              />
            </div>

            {/* Chart 5: Daily Data & Service Budget */}
            <DailyDataChart
              dailyRecords={dailyRecords}
              activeMonth={isQuarter || isRange ? (activeTab as any) : currentMonthNum}
              monthLabel={currentDataset.label}
              regions={currentDataset?.regions}
            />

            {/* Combined Revenue vs Cost VAT */}
            <CombinedChart
              regions={currentDataset.regions}
              monthLabel={currentDataset.label}
              displayUnit={displayUnit}
            />

            {/* Viet Kieu Revenue & Cost Chart */}
            <VietKieuChart
              monthlyData={monthlyDatasets}
              activeMonth={typeof activeTab === 'number' ? activeTab : undefined}
              displayUnit={displayUnit}
            />

            {/* Detailed Regional & Service Table */}
            <RegionalDetailTable
              regions={currentDataset.regions}
              monthLabel={currentDataset.label}
              displayUnit={displayUnit}
              selectedRegionFilter={selectedRegionFilter}
              onClearRegionFilter={() => setSelectedRegionFilter(null)}
              selectedServiceFilter={selectedServiceFilter}
              onClearServiceFilter={() => setSelectedServiceFilter(null)}
              onSelectRegionFilter={setSelectedRegionFilter}
              dailyRecords={dailyRecords}
              activeMonth={activeTab}
            />
          </div>
        ) : null}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-[1650px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-slate-400 font-medium">Báo Cáo Doanh Thu Chuyên Biệt — Hệ Thống Nha Khoa Tâm Đức Smile</p>
          <p className="text-slate-600">© 2026 Team Google Ads. Tài Liệu Bảo Mật - Lưu Hành Nội Bộ</p>
        </div>
      </footer>
    </div>
  );
}
