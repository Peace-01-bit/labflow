import { CHART, deptColor } from "@/components/charts/colors";
import { formatPercent } from "@/lib/format";
import type { DepartmentShare } from "@/lib/types";

const SIZE = 160;
const R = 60;
const STROKE = 22;
const C = 2 * Math.PI * R;
const CENTER = SIZE / 2;

export function DepartmentDonut({ data }: { data: DepartmentShare[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const segments = data.map((d, i) => {
    const frac = total > 0 ? d.count / total : 0;
    const prior = data
      .slice(0, i)
      .reduce((sum, x) => sum + (total > 0 ? x.count / total : 0), 0);
    return { ...d, frac, offset: -prior * C };
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-32 w-32 shrink-0"
        role="img"
        aria-label="Completed tests by department"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={R}
          fill="none"
          stroke={CHART.track}
          strokeWidth={STROKE}
        />
        {segments
          .filter((s) => s.count > 0)
          .map((s) => (
            <circle
              key={s.department}
              cx={CENTER}
              cy={CENTER}
              r={R}
              fill="none"
              stroke={deptColor(s.department)}
              strokeWidth={STROKE}
              strokeDasharray={`${s.frac * C} ${C}`}
              strokeDashoffset={s.offset}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
              aria-label={`${s.department}: ${s.count} tests (${formatPercent(s.percent)})`}
            >

            </circle>
          ))}
        <text
          x={CENTER}
          y={CENTER - 1}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={CHART.value}
        >
          {total}
        </text>
        <text
          x={CENTER}
          y={CENTER + 14}
          textAnchor="middle"
          fontSize={10}
          fill={CHART.label}
        >
          tests
        </text>
      </svg>

      <ul className="w-full space-y-1.5">
        {data.map((d) => (
          <li key={d.department} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: deptColor(d.department) }}
            />
            <span className="flex-1 truncate text-muted">{d.department}</span>
            <span className="font-semibold text-text">{d.count}</span>
            <span className="w-12 text-right text-subtle tabular-nums">
              {formatPercent(d.percent)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}