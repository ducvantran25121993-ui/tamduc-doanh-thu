import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
  ReferenceLine,
} from 'recharts';
import { Wallet, ArrowUpDown, BarChart2, LayoutList, Hash } from 'lucide-react';
import { RegionData } from '../data/revenueData';
import { DisplayUnit } from '../types';
import { formatVND, formatChartAxisVND, formatPercent } from '../utils/formatters';
import {
  GlassChartDefs,
  GLASS_GRID_PROPS,
  GLASS_AXIS_PROPS,
  GLASS_CURSOR,
  GLASS_BAR_BG,
  formatCompactBarVND,
} from './GlassChartPrimitives';

interface CostChartProps {
  regions: RegionData[];
  monthLabel: string;
  displayUnit: DisplayUnit;
}

export const CostChart: React.FC<CostChartProps> = ({
  regions,
  monthLabel,
  displayUnit,
}) => {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'alpha'>('desc');
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const totalCost = regions.reduce((acc, r) => acc + (r.costVAT || 0), 0);

  const chartData = [...regions]
    .map((r) => ({
      name: r.name,
      costVAT: r.costVAT || 0,
      cpDichVu: r.cpDichVu || 0,
      revenue: r.revenue || 0,
      sharePercent: totalCost > 0 ? ((r.costVAT || 0) / totalCost) * 100 : 0,
    }))
    .sort((a, b) => {
      if (sortOrder === 'desc') return b.costVAT - a.costVAT;
      if (sortOrder === 'asc') return a.costVAT - b.costVAT;
      return a.name.localeCompare(b.name);
    });

  const nonZeroCosts = chartData.filter((d) => d.costVAT > 0);
  const avgCost =
    nonZeroCosts.length > 0
      ? nonZeroCosts.reduce((sum, d) => sum + d.costVAT, 0) / nonZeroCosts.length
      : 0;
  const maxCost = Math.max(...chartData.map((d) => d.costVAT), 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const vsAvg = avgCost > 0 ? ((data.costVAT - avgCost) / avgCost) * 100 : 0;
      return (
        <div className="bg-slate-900/95 backdrop-blur-xl border border-white/15 p-3.5 rounded-xl shadow-2xl text-xs space-y-1.5 z-50 min-w-[215px]">
          <p className="font-bold text-white text-sm border-b border-slate-800 pb-1 flex items-center justify-between gap-3">
            <span>{data.name}</span>
            <span className="text-amber-400 font-semibold">{monthLabel}</span>
          </p>
          <div className="flex justify-between items-center text-slate-300 pt-1">
            <span className="text-amber-400 font-medium">Chi Phí (VAT):</span>
            <span className="font-bold text-amber-300 tabular-nums">
              {formatVND(data.costVAT, displayUnit)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Tỷ trọng chi phí:</span>
            <span className="font-semibold text-slate-200 tabular-nums">
              {formatPercent(data.sharePercent)}
            </span>
          </div>
          {avgCost > 0 && (
            <div className="flex justify-between items-center text-slate-400">
              <span>So với TB hệ thống:</span>
              <span
                className={`font-semibold tabular-nums ${
                  vsAvg > 0 ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                {vsAvg > 0 ? '+' : ''}
                {vsAvg.toFixed(1)}%
              </span>
            </div>
          )}
          {data.cpDichVu > 0 && (
            <div className="flex justify-between items-center text-slate-400 pt-1 border-t border-slate-800/80">
              <span>CP Dịch Vụ:</span>
              <span className="font-medium text-slate-300 tabular-nums">
                {formatVND(data.cpDichVu, displayUnit)}
              </span>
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
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Wallet className="w-4 h-4" />
            </div>
            <span>Chi Phí (VAT) Tháng Theo Từng Khu Vực</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {monthLabel} • Tổng chi phí:{' '}
            <strong className="text-amber-400">{formatVND(totalCost, displayUnit)}</strong>
            {avgCost > 0 && (
              <span className="text-slate-500 ml-1.5">
                • TB: <strong className="text-slate-300">{formatVND(avgCost, displayUnit)}</strong>
              </span>
            )}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              showLabels
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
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
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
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
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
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
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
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
              margin={{ top: 10, right: 56, left: 60, bottom: 10 }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <GlassChartDefs idPrefix="cost-chart" />
              <CartesianGrid {...GLASS_GRID_PROPS} horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={formatChartAxisVND}
                {...GLASS_AXIS_PROPS}
              />
              <YAxis
                type="category"
                dataKey="name"
                {...GLASS_AXIS_PROPS}
                width={85}
              />
              <Tooltip content={<CustomTooltip />} cursor={GLASS_CURSOR} />
              {avgCost > 0 && (
                <ReferenceLine
                  x={avgCost}
                  stroke="#fbbf24"
                  strokeOpacity={0.55}
                  strokeDasharray="4 4"
                  label={{
                    value: `TB ${formatCompactBarVND(avgCost)}`,
                    position: 'top',
                    fill: '#fbbf24',
                  }}
                />
              )}
              <Bar
                dataKey="costVAT"
                name="Chi Phí (VAT)"
                radius={[0, 8, 8, 0]}
                background={GLASS_BAR_BG}
                maxBarSize={26}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((entry, index) => {
                  const isTop = entry.costVAT > 0 && entry.costVAT === maxCost;
                  const isDimmed = hoveredIndex !== null && hoveredIndex !== index;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        isTop
                          ? 'url(#cost-chart-amber-top-h)'
                          : 'url(#cost-chart-amber-h)'
                      }
                      stroke={isTop ? '#fde68a' : 'rgba(251, 191, 36, 0.35)'}
                      strokeWidth={isTop ? 1.25 : 0.6}
                      fillOpacity={isDimmed ? 0.38 : 1}
                      filter={hoveredIndex === index || isTop ? 'url(#cost-chart-glow)' : undefined}
                    />
                  );
                })}
                {showLabels && (
                  <LabelList
                    dataKey="costVAT"
                    position="right"
                    formatter={(val: any) => formatCompactBarVND(Number(val))}
                  />
                )}
              </Bar>
            </BarChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 28, right: 12, left: 10, bottom: 45 }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <GlassChartDefs idPrefix="cost-chart" />
              <CartesianGrid {...GLASS_GRID_PROPS} vertical={false} />
              <XAxis
                dataKey="name"
                {...GLASS_AXIS_PROPS}
                interval={0}
                angle={-35}
                textAnchor="end"
              />
              <YAxis
                tickFormatter={formatChartAxisVND}
                {...GLASS_AXIS_PROPS}
                width={65}
              />
              <Tooltip content={<CustomTooltip />} cursor={GLASS_CURSOR} />
              {avgCost > 0 && (
                <ReferenceLine
                  y={avgCost}
                  stroke="#fbbf24"
                  strokeOpacity={0.55}
                  strokeDasharray="4 4"
                  label={{
                    value: `TB ${formatCompactBarVND(avgCost)}`,
                    position: 'insideTopRight',
                    fill: '#fbbf24',
                  }}
                />
              )}
              <Bar
                dataKey="costVAT"
                name="Chi Phí (VAT)"
                radius={[8, 8, 2, 2]}
                background={GLASS_BAR_BG}
                maxBarSize={42}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((entry, index) => {
                  const isTop = entry.costVAT > 0 && entry.costVAT === maxCost;
                  const isDimmed = hoveredIndex !== null && hoveredIndex !== index;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        isTop
                          ? 'url(#cost-chart-amber-top-v)'
                          : 'url(#cost-chart-amber-v)'
                      }
                      stroke={isTop ? '#fde68a' : 'rgba(251, 191, 36, 0.35)'}
                      strokeWidth={isTop ? 1.25 : 0.6}
                      fillOpacity={isDimmed ? 0.38 : 1}
                      filter={hoveredIndex === index || isTop ? 'url(#cost-chart-glow)' : undefined}
                    />
                  );
                })}
                {showLabels && (
                  <LabelList
                    dataKey="costVAT"
                    position="top"
                    offset={6}
                    formatter={(val: any) => formatCompactBarVND(Number(val))}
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
