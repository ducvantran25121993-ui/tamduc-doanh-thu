import React from 'react';

export const GLASS_GRID_PROPS = {
  stroke: '#94a3b8',
  strokeOpacity: 0.16,
  strokeDasharray: '4 4',
} as const;

export const GLASS_AXIS_PROPS = {
  stroke: '#94a3b8',
  axisLine: false,
  tickLine: false,
  fontSize: 11,
} as const;

export const GLASS_CURSOR = {
  fill: 'rgba(56, 189, 248, 0.08)',
  radius: 8,
} as const;

export const GLASS_BAR_BG = {
  fill: 'rgba(148, 163, 184, 0.065)',
  radius: 8,
} as const;

/**
 * Rút gọn số tiền để hiển thị gọn gàng trên đỉnh cột
 */
export function formatCompactBarVND(value: number): string {
  if (!value || isNaN(value) || value === 0) return '';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}Tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(0)}Tr`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(0)}K`;
  }
  return `${sign}${Math.round(abs)}`;
}

/**
 * Rút gọn số lượng data trên đỉnh cột
 */
export function formatCompactBarCount(value: number): string {
  if (!value || isNaN(value) || value <= 0) return '';
  if (value >= 10_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return Math.round(value).toLocaleString('vi-VN');
}

interface GlassChartDefsProps {
  idPrefix: string;
  customColors?: Array<{ id: string; color: string }>;
}

/**
 * SVG Gradients & Glow Filters cho Glassy Crystal Bars (dọc & ngang)
 */
export const GlassChartDefs: React.FC<GlassChartDefsProps> = ({
  idPrefix,
  customColors = [],
}) => {
  const presets = [
    { key: 'amber', top: '#fbbf24', mid: '#f59e0b', bottom: '#b45309' },
    { key: 'amber-top', top: '#fde68a', mid: '#f59e0b', bottom: '#d97706' },
    { key: 'emerald', top: '#34d399', mid: '#10b981', bottom: '#047857' },
    { key: 'emerald-top', top: '#6ee7b7', mid: '#10b981', bottom: '#059669' },
    { key: 'cyan', top: '#22d3ee', mid: '#06b6d4', bottom: '#0369a1' },
    { key: 'blue', top: '#60a5fa', mid: '#3b82f6', bottom: '#1d4ed8' },
    { key: 'purple', top: '#c084fc', mid: '#a855f7', bottom: '#6d28d9' },
    { key: 'pink', top: '#f472b6', mid: '#ec4899', bottom: '#be185d' },
    { key: 'rose', top: '#fb7185', mid: '#f43f5e', bottom: '#be123c' },
  ];

  return (
    <defs>
      {/* Subtle Top Glow Filter */}
      <filter id={`${idPrefix}-glow`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.5" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>

      {presets.map((p) => (
        <React.Fragment key={p.key}>
          {/* Vertical Crystal Gradient */}
          <linearGradient id={`${idPrefix}-${p.key}-v`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.top} stopOpacity={0.98} />
            <stop offset="45%" stopColor={p.mid} stopOpacity={0.82} />
            <stop offset="100%" stopColor={p.bottom} stopOpacity={0.34} />
          </linearGradient>

          {/* Horizontal Crystal Gradient */}
          <linearGradient id={`${idPrefix}-${p.key}-h`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={p.bottom} stopOpacity={0.36} />
            <stop offset="55%" stopColor={p.mid} stopOpacity={0.84} />
            <stop offset="100%" stopColor={p.top} stopOpacity={0.98} />
          </linearGradient>
        </React.Fragment>
      ))}

      {customColors.map((item) => (
        <React.Fragment key={item.id}>
          <linearGradient id={`${idPrefix}-custom-${item.id}-v`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={item.color} stopOpacity={0.96} />
            <stop offset="55%" stopColor={item.color} stopOpacity={0.72} />
            <stop offset="100%" stopColor={item.color} stopOpacity={0.28} />
          </linearGradient>
          <linearGradient id={`${idPrefix}-custom-${item.id}-h`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={item.color} stopOpacity={0.30} />
            <stop offset="55%" stopColor={item.color} stopOpacity={0.74} />
            <stop offset="100%" stopColor={item.color} stopOpacity={0.96} />
          </linearGradient>
        </React.Fragment>
      ))}
    </defs>
  );
};
