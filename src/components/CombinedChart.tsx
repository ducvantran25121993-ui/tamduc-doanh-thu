import React, { useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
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
import { Scale, ArrowUpDown, TrendingUp, Hash, Layers } from 'lucide-react';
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

interface CombinedChartProps {
  regions: RegionData[];
  monthLabel: string;
  displayUnit: DisplayUnit;
}

export const CombinedChart: React.FC<CombinedChartProps> = ({
  regions,
  monthLabel,
  displayUnit,
}) => {
  const [sortKey, setSortKey] = useState<'revenue' | 'cost' | 'profit'>('revenue');
  const [showRatioLine, setShowRatioLine] = useState<boolean>(true);
  const [showProfitBar, setShowProfitBar] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chartData = [...regions]
    .map((r) => {
      const revenue = r.revenue || 0;
      const costVAT = r.costVAT || 0;
      const profit = revenue - costVAT;
      const ratio = revenue > 0 ? Number(((costVAT / revenue) * 100).toFixed(1)) : 0;
      return {
        name: r.name,
        revenue,
        costVAT,
        profit,
        ratio,
      };
    })
    .sort((a, b) => {
      if (sortKey === 'revenue') return b.revenue - a.revenue;
      if (sortKey === 'cost') return b.costVAT - a.costVAT;
      return b.profit - a.profit;
    });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 backdrop-blur-xl border border-white/15 p-3.5 rounded-xl shadow-2xl text-xs space-y-1.5 z-50 min-w-[225px]">
          <p className="font-bold text-white text-sm border-b border-slate-800 pb-1 flex items-center justify-between gap-3">
            <span>{data.name}</span>
            <span className="text-blue-400 font-semibold">{monthLabel}</span>
          </p>
          <div className="flex justify-between items-center text-slate-300 pt-1">
            <span className="text-emerald-400 font-medium">Doanh Thu:</span>
            <span className="font-bold text-emerald-300 tabular-nums">
              {formatVND(data.revenue, displayUnit)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-amber-400 font-medium">Chi Phí (VAT):</span>
            <span className="font-bold text-amber-300 tabular-nums">
              {formatVND(data.costVAT, displayUnit)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-300 border-t border-slate-800/80 pt-1">
            <span className="text-blue-400 font-medium">Lợi Nhuận:</span>
            <span
              className={`font-bold tabular-nums ${
                data.profit >= 0 ? 'text-blue-400' : 'text-rose-400'
              }`}
            >
              {formatVND(data.profit, displayUnit)}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Tỷ lệ % CP/DT:</span>
            <span
              className={`font-semibold tabular-nums ${
                data.ratio <= 15
                  ? 'text-emerald-400'
                  : data.ratio <= 35
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {formatPercent(data.ratio)}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Scale className="w-4 h-4" />
            </div>
            <span>So Sánh Doanh Thu vs Chi Phí (VAT)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {monthLabel} • Tương quan Doanh Thu, Chi Phí (VAT) &amp; đường tỷ lệ % CP/DT (mục tiêu ≤15%)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowRatioLine((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              showRatioLine
                ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Bật/tắt đường xu hướng % CP/DT"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>% CP/DT</span>
          </button>

          <button
            onClick={() => setShowProfitBar((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              showProfitBar
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Bật/tắt cột Lợi Nhuận"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Cột Lợi Nhuận</span>
          </button>

          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              showLabels
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Bật/tắt hiển thị số trên đỉnh cột"
          >
            <Hash className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Số đỉnh cột</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 font-medium hidden sm:flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3 text-slate-400" />
            </span>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as any)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="revenue">Doanh Thu cao nhất</option>
              <option value="cost">Chi Phí cao nhất</option>
              <option value="profit">Lợi Nhuận cao nhất</option>
            </select>
          </div>
        </div>
      </div>

      <div className="h-[395px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 28, right: showRatioLine ? 12 : 10, left: 10, bottom: 45 }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <GlassChartDefs idPrefix="comb-chart" />
            <CartesianGrid {...GLASS_GRID_PROPS} vertical={false} />
            <XAxis
              dataKey="name"
              {...GLASS_AXIS_PROPS}
              interval={0}
              angle={-35}
              textAnchor="end"
            />
            <YAxis
              yAxisId="left"
              tickFormatter={formatChartAxisVND}
              {...GLASS_AXIS_PROPS}
              width={65}
            />
            {showRatioLine && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tickFormatter={(v) => `${v}%`}
                {...GLASS_AXIS_PROPS}
                width={44}
                domain={[0, 'auto']}
              />
            )}
            <Tooltip content={<CustomTooltip />} cursor={GLASS_CURSOR} />
            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: '15px', fontSize: '12px' }}
            />
            {showRatioLine && (
              <ReferenceLine
                yAxisId="right"
                y={15}
                stroke="#c084fc"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
                label={{
                  value: 'KPI 15%',
                  position: 'insideTopRight',
                  fill: '#c084fc',
                }}
              />
            )}
            <Bar
              yAxisId="left"
              dataKey="revenue"
              name="Doanh Thu"
              radius={[7, 7, 2, 2]}
              background={GLASS_BAR_BG}
              maxBarSize={26}
              onMouseEnter={(_, idx) => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {chartData.map((_, idx) => (
                <Cell
                  key={`rev-${idx}`}
                  fill="url(#comb-chart-emerald-v)"
                  stroke="rgba(52, 211, 153, 0.4)"
                  strokeWidth={0.7}
                  fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                />
              ))}
              {showLabels && (
                <LabelList
                  dataKey="revenue"
                  position="top"
                  offset={5}
                  formatter={(val: any) => formatCompactBarVND(Number(val))}
                />
              )}
            </Bar>
            <Bar
              yAxisId="left"
              dataKey="costVAT"
              name="Chi Phí (VAT)"
              radius={[7, 7, 2, 2]}
              background={GLASS_BAR_BG}
              maxBarSize={26}
              onMouseEnter={(_, idx) => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {chartData.map((_, idx) => (
                <Cell
                  key={`cost-${idx}`}
                  fill="url(#comb-chart-amber-v)"
                  stroke="rgba(251, 191, 36, 0.4)"
                  strokeWidth={0.7}
                  fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                />
              ))}
              {showLabels && (
                <LabelList
                  dataKey="costVAT"
                  position="top"
                  offset={5}
                  formatter={(val: any) => formatCompactBarVND(Number(val))}
                />
              )}
            </Bar>
            {showProfitBar && (
              <Bar
                yAxisId="left"
                dataKey="profit"
                name="Lợi Nhuận"
                radius={[7, 7, 2, 2]}
                background={GLASS_BAR_BG}
                maxBarSize={24}
                onMouseEnter={(_, idx) => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {chartData.map((entry, idx) => (
                  <Cell
                    key={`profit-${idx}`}
                    fill={entry.profit >= 0 ? 'url(#comb-chart-blue-v)' : 'url(#comb-chart-rose-v)'}
                    stroke={entry.profit >= 0 ? 'rgba(96, 165, 250, 0.4)' : 'rgba(251, 113, 133, 0.45)'}
                    strokeWidth={0.7}
                    fillOpacity={hoveredIndex !== null && hoveredIndex !== idx ? 0.38 : 1}
                  />
                ))}
              </Bar>
            )}
            {showRatioLine && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="ratio"
                name="% CP/DT"
                stroke="#c084fc"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#c084fc', stroke: '#0f172a', strokeWidth: 1.5 }}
                activeDot={{ r: 5.5, fill: '#e879f9', stroke: '#ffffff', strokeWidth: 2 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
