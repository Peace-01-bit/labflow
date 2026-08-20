import { CHART } from "@/components/charts/colors";
import type { DailyVolume } from "@/lib/types";

const W = 640;
const H = 230;
const PAD_X = 8;
const PAD_TOP = 28;
const PAD_BOTTOM = 34;
const GRID = 4;

export function SampleVolumeChart({ data }: { data: DailyVolume[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const plotW = W - PAD_X * 2;
  const plotH = H - PAD_TOP - PAD_BOTTOM;
  const gap = 24;
  const barW = (plotW - gap * (data.length - 1)) / data.length;
  const baseline = H - PAD_BOTTOM;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Sample volume by day of the week"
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
        const x = PAD_X + i * (barW + gap);
        const h = Math.max((d.count / max) * plotH, 2);
        const y = baseline - h;
        return (
          <g key={d.day}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={6}
              fill={CHART.bar}
              opacity={0.9}
              aria-label={`${d.day}: ${d.count} sample${d.count === 1 ? "" : "s"}`}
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
              {d.count > 0 ? d.count : ""}
            </text>
            <text
              x={x + barW / 2}
              y={baseline + 18}
              fontSize={11}
              fill={CHART.label}
              textAnchor="middle"
            >
              {d.day.slice(0, 3)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}