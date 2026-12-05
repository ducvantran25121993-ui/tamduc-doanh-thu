import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList,
  ReferenceLine,
} from 'recharts';
import { Users, ArrowUpDown, BarChart2, LayoutList, Hash } from 'lucide-react';
import { RegionData } from '../data/revenueData';
import { formatPercent } from '../utils/formatters';
import {
  GlassChartDefs,
  GLASS_GRID_PROPS,
  GLASS_AXIS_PROPS,
  GLASS_CURSOR,
  GLASS_BAR_BG,
  formatCompactBarCount,
} from './GlassChartPrimitives';

interface RegionDataChartProps {
  regions: RegionData[];
  monthLabel: string;
}

export const RegionDataChart: React.FC<RegionDataChartProps> = ({
  regions,
  monthLabel,
}) => {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'alpha'>('desc');
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const totalDataDichVu = regions.reduce((acc, r) => {
    const svcSum = r.services.reduce((sum, s) => sum + (s.dataCount || 0), 0);
    return acc + (svcSum > 0 ? svcSum : (r.totalData || 0));
  }, 0);

  const totalDataChatLuong = regions.reduce((acc, r) => {
    return acc + (r.dataChatLuong || 0);
  }, 0);

  const grandQualityRatio = totalDataDichVu > 0 ? (totalDataChatLuong / totalDataDichVu) * 100 : 0;

  const chartData = [...regions]
    .map((r) => {
      const svcSum = r.services.reduce((sum, s) => sum + (s.dataCount || 0), 0);
      const dataDichVu = svcSum > 0 ? svcSum : (r.totalData || 0);
      const dataChatLuong = r.dataChatLuong || 0;
      const qualityRatio = dataDichVu > 0 ? (dataChatLuong / dataDichVu) * 100 : 0;
      return {
        name: r.name,
        dataDichVu,
        dataChatLuong,
        qualityRatio,
        costVAT: r.costVAT || 0,
        revenue: r.revenue || 0,
        sharePercent: totalDataDichVu > 0 ? (dataDichVu / totalDataDichVu) * 100 : 0,
        services: r.services,
      };
    })
    .sort((a, b) => {
      if (sortOrder === 'desc') return b.dataDichVu - a.dataDichVu;
      if (sortOrder === 'asc') return a.dataDichVu - b.dataDichVu;
      return a.name.localeCompare(b.name);
    });

  const nonZeroData = chartData.filter((d) => d.dataDichVu > 0);
  const avgDataDV =
    nonZeroData.length > 0
      ? Math.round(nonZeroData.reduce((s, d) => s + d.dataDichVu, 0) / nonZeroData.length)
      : 0;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 backdrop-blur-xl border border-white/15 p-3.5 rounded-xl shadow-2xl text-xs space-y-1.5 z-50 min-w-[225px]">
          <p className="font-bold text-white text-sm border-b border-slate-800 pb-1 flex items-center justify-between gap-3">
            <span>{data.name}</span>
            <span className="text-cyan-400 font-semibold">{monthLabel}</span>
          </p>
          <div className="flex justify-between items-center text-slate-300 pt-1">
            <span className="text-cyan-400 font-medium">Data Dịch Vụ:</span>
            <span className="font-bold text-cyan-300 text-sm tabular-nums">
              {data.dataDichVu.toLocaleString('vi-VN')}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-emerald-400 font-medium">Data CL (Chất Lượng):</span>
            <span className="font-bold text-emerald-300 text-sm tabular-nums">
              {data.dataChatLuong.toLocaleString('vi-VN')}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Tỷ Lệ Chất Lượng:</span>
            <span className="font-bold text-emerald-400 tabular-nums">
              {formatPercent(data.qualityRatio)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Tỷ trọng Data DV:</span>
            <span className="font-semibold text-slate-200 tabular-nums">
              {formatPercent(data.sharePercent)}
            </span>
          </div>
          {data.services && data.services.length > 0 && (
            <div className="border-t border-slate-800/80 pt-1 mt-1 space-y-1">
              <span className="text-slate-400 font-medium text-[11px]">Chi tiết dịch vụ:</span>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px]">
                {data.services.map((s: any, idx: number) => (
                  <div key={`srv-pop-${s.name || idx}`} className="flex justify-between text-slate-300">
                    <span className="text-slate-400">{s.name}:</span>
                    <span className="font-semibold tabular-nums">{s.dataCount || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Users className="w-4 h-4" />
            </div>
            <span>Data Dịch Vụ & Data CL Theo Khu Vực</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {monthLabel} • Data DV:{' '}
            <strong className="text-cyan-400">{totalDataDichVu.toLocaleString('vi-VN')}</strong> • Data CL:{' '}
            <strong className="text-emerald-400">{totalDataChatLuong.toLocaleString('vi-VN')}</strong>{' '}
            <span className="text-slate-500">(Tỷ lệ CL: {formatPercent(grandQualityRatio)})</span>
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              showLabels
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Bật/tắt hiển thị số trên đỉnh cột"
          >
            <Hash className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Số đỉnh cột</span>
          </button>

          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setIsHorizontal(false)}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                !isHorizontal
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Cột đứng"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đứng</span>
            </button>
            <button
              onClick={() => setIsHorizontal(true)}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                isHorizontal
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Cột ngang"
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ngang</span>
            </button>
          </div>

          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() =>
                setSortOrder((prev) =>
                  prev === 'desc' ? 'asc' : prev === 'asc' ? 'alpha' : 'desc'
                )
              }
              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                {sortOrder === 'desc'
                  ? 'Giảm dần'
                  : sortOrder === 'asc'
                  ? 'Tăng dần'
                  : 'Tên A-Z'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[385px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {isHorizontal ? (
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 10, right: 44, left: 60, bottom: 10 }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <GlassChartDefs idPrefix="reg-data" />
              <CartesianGrid {...GLASS_GRID_PROPS} horizontal={false} />
              <XAxis type="number" {...GLASS_AXIS_PROPS} />
              <YAxis type="category" dataKey="name" {...GLASS_AXIS_PROPS} width={85} />
              <Tooltip content={<CustomTooltip />} cursor={GLASS_CURSOR} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }} />
              {avgDataDV > 0 && (
                <ReferenceLine
                  x={avgDataDV}
                  stroke="#22d3ee"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                  label={{
                    value: `TB ${avgDataDV}`,
                    position: 'top',
                    fill: '#22d3ee',
                  }}
                />
              )}
              <Bar
                dataKey="dataDichVu"
                name="Data Dịch Vụ"
                radius={[0, 6, 6, 0]}
                background={GLASS_BAR_BG}
                maxBarSize={18}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((_, idx) => (
                  <Cell
                    key={`dv-h-${idx}`}
                    fill="url(#reg-data-cyan-h)"
                    stroke="rgba(34, 211, 238, 0.35)"
                    strokeWidth={0.6}
                    fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                  />
                ))}
                {showLabels && (
                  <LabelList
                    dataKey="dataDichVu"
                    position="right"
                    formatter={(val: any) => formatCompactBarCount(Number(val))}
                  />
                )}
              </Bar>
              <Bar
                dataKey="dataChatLuong"
                name="Data CL (Chất Lượng)"
                radius={[0, 6, 6, 0]}
                background={GLASS_BAR_BG}
                maxBarSize={18}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((_, idx) => (
                  <Cell
                    key={`cl-h-${idx}`}
                    fill="url(#reg-data-emerald-h)"
                    stroke="rgba(52, 211, 153, 0.35)"
                    strokeWidth={0.6}
                    fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                  />
                ))}
                {showLabels && (
                  <LabelList
                    dataKey="dataChatLuong"
                    position="right"
                    formatter={(val: any) => formatCompactBarCount(Number(val))}
                  />
                )}
              </Bar>
            </BarChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 28, right: 10, left: 10, bottom: 45 }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <GlassChartDefs idPrefix="reg-data" />
              <CartesianGrid {...GLASS_GRID_PROPS} vertical={false} />
              <XAxis
                dataKey="name"
                {...GLASS_AXIS_PROPS}
                interval={0}
                angle={-35}
                textAnchor="end"
              />
              <YAxis {...GLASS_AXIS_PROPS} width={50} />
              <Tooltip content={<CustomTooltip />} cursor={GLASS_CURSOR} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }} />
              {avgDataDV > 0 && (
                <ReferenceLine
                  y={avgDataDV}
                  stroke="#22d3ee"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                  label={{
                    value: `TB ${avgDataDV}`,
                    position: 'insideTopRight',
                    fill: '#22d3ee',
                  }}
                />
              )}
              <Bar
                dataKey="dataDichVu"
                name="Data Dịch Vụ"
                radius={[7, 7, 2, 2]}
                background={GLASS_BAR_BG}
                maxBarSize={26}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((_, idx) => (
                  <Cell
                    key={`dv-v-${idx}`}
                    fill="url(#reg-data-cyan-v)"
                    stroke="rgba(34, 211, 238, 0.35)"
                    strokeWidth={0.6}
                    fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                  />
                ))}
                {showLabels && (
                  <LabelList
                    dataKey="dataDichVu"
                    position="top"
                    offset={5}
                    formatter={(val: any) => formatCompactBarCount(Number(val))}
                  />
                )}
              </Bar>
              <Bar
                dataKey="dataChatLuong"
                name="Data CL (Chất Lượng)"
                radius={[7, 7, 2, 2]}
                background={GLASS_BAR_BG}
                maxBarSize={26}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((_, idx) => (
                  <Cell
                    key={`cl-v-${idx}`}
                    fill="url(#reg-data-emerald-v)"
                    stroke="rgba(52, 211, 153, 0.35)"
                    strokeWidth={0.6}
                    fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                  />
                ))}
                {showLabels && (
                  <LabelList
                    dataKey="dataChatLuong"
                    position="top"
                    offset={5}
                    formatter={(val: any) => formatCompactBarCount(Number(val))}
                  />
                )}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
