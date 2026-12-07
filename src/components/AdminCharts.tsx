import React from 'react';

export const StatusFunnelChart: React.FC<{
  data: { status: string; count: number }[];
}> = ({ data }) => {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="space-y-3">
      {data.map((row) => {
        const pct = Math.round((row.count / max) * 100);
        const barColor =
          row.status === 'Admission Confirmed'
            ? 'bg-emerald-600'
            : row.status === 'Not Interested'
              ? 'bg-slate-400'
              : row.status === 'Follow-up Required'
                ? 'bg-amber-500'
                : 'bg-[#2563EB]';
        return (
          <div key={row.status} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#263238]">{row.status}</span>
              <span className="font-mono font-semibold text-[#102A43] tabular-nums">
                {row.count}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const CourseDemandChart: React.FC<{
  data: { course: string; count: number }[];
}> = ({ data }) => {
  if (data.length === 0) {
    return (
      <p className="text-xs text-slate-500 py-8 text-center">
        No enquiry records yet to plot course demand.
      </p>
    );
  }
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="space-y-3">
      {data.slice(0, 7).map((item) => {
        const pct = Math.round((item.count / max) * 100);
        return (
          <div key={item.course} className="space-y-1">
            <div className="flex items-center justify-between text-xs gap-3">
              <span className="text-[#263238] truncate">{item.course}</span>
              <span className="font-mono font-semibold text-[#102A43] tabular-nums shrink-0">
                {item.count}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-md bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-md bg-[#102A43]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const EnquiryTrendSvg: React.FC<{
  data: { date: string; count: number }[];
}> = ({ data }) => {
  if (data.length === 0) {
    return (
      <p className="text-xs text-slate-500 py-8 text-center">
        Submit enquiries to view daily trend analytics.
      </p>
    );
  }

  const max = Math.max(1, ...data.map((d) => d.count));
  const width = 460;
  const height = 160;
  const padX = 28;
  const padY = 20;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padX + chartW / 2
        : padX + (idx / (data.length - 1)) * chartW;
    const y = padY + chartH - (d.count / max) * chartH;
    return { ...d, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44">
        <line
          x1={padX}
          y1={padY + chartH}
          x2={width - padX}
          y2={padY + chartH}
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <line
          x1={padX}
          y1={padY}
          x2={width - padX}
          y2={padY}
          stroke="#E2E8F0"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}
        {points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#102A43" stroke="#F4B942" strokeWidth="2" />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#102A43"
              fontFamily="JetBrains Mono, monospace"
            >
              {p.count}
            </text>
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fontSize="9"
              fill="#64748B"
              fontFamily="JetBrains Mono, monospace"
            >
              {p.date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
