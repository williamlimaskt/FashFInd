export default function Sparkline({ data, positive = true }: { data: number[]; positive?: boolean }) {
  if (!data || data.length < 2) return null;
  const w = 120, h = 36, p = 2;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data
    .map((v, i) => {
      const x = p + (i * (w - p * 2)) / (data.length - 1);
      const y = h - p - ((v - min) / (max - min || 1)) * (h - p * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-[120px] h-9">
      <polyline
        points={pts}
        stroke={positive ? "var(--clay)" : "var(--muted-foreground)"}
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
