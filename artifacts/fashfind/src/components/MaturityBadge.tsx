const MAP: Record<string, string> = {
  "Emergente": "bg-clay/30 text-ink",
  "Em crescimento": "bg-clay text-paper",
  "Consolidada": "bg-ink text-paper",
  "Saturada": "bg-sand text-ink",
  "Em queda": "bg-muted text-muted-foreground",
};

export default function MaturityBadge({ maturity }: { maturity: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest ${MAP[maturity] ?? "bg-muted text-ink"}`}>
      <span className="size-1 rounded-full bg-current" />
      {maturity}
    </span>
  );
}
