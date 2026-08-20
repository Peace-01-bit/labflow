import { CHART } from "@/components/charts/colors";
import type { ReasonStat } from "@/lib/types";

const W = 560;
const H = 220;
const PAD_X = 8;
const PAD_TOP = 24;
const PAD_BOTTOM = 40;
const GRID = 4;

export function RejectionChart({ data }: { data: ReasonStat[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const plotW = W - PAD_X * 2;
  const plotH = H - PAD_TOP - PAD_BOTTOM;
  const baseline = H - PAD_BOTTOM;
  const n = Math.max(data.length, 1);
  const gap = 20;
  const barW = Math.min((plotW - gap * (n - 1)) / n, 120);
  const startX = PAD_X + (plotW - (barW * n + gap * (n - 1))) / 2;

  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted">
        No rejections recorded this week.
      </p>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Rejection counts by reason"
    >
      {Array.from({ length: GRID + 1 }, (_, i) => {
        const y = PAD_TOP + (plotH / GRID) * i;
        const value = Math.round((max / GRID) * (GRID - i));
        return (
          <g key={i}>
            <line
              x1={PAD_X}
              x2={W - PAD_X}
              y1={y}
              y2={y}
              stroke={CHART.grid}
              strokeWidth={1}
            />
            <text x={PAD_X} y={y - 4} fontSize={10} fill={CHART.axis}>
              {value}
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const x = startX + i * (barW + gap);
        const h = Math.max((d.count / max) * plotH, 2);
        const y = baseline - h;
        const label = d.reason.length > 14 ? `${d.reason.slice(0, 13)}…` : d.reason;
        return (
          <g key={d.reason}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={6}
              fill={CHART.barDanger}
              opacity={0.9}
              aria-label={`${d.reason}: ${d.count} (${d.percent.toFixed(0)}%)`}
            >
              
            </rect>
            <text
              x={x + barW / 2}
              y={y - 8}
              fontSize={11}
              fontWeight={600}
              fill={CHART.value}
              textAnchor="middle"
            >
              {d.count}
            </text>
            <text
              x={x + barW / 2}
              y={baseline + 18}
              fontSize={10}
              fill={CHART.label}
              textAnchor="middle"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}