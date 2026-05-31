interface Props {
  label: string;
  value: number;
  accent?: boolean;
}

export default function ScoreBar({ label, value, accent }: Props) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
        <span className="font-mono text-[11px]">{value}%</span>
      </div>
      <div className="relative h-1.5 bg-border overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 ${accent ? "bg-clay" : "bg-ink"}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
