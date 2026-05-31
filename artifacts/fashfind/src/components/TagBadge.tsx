const MAP: Record<string, string> = {
  "Alerta": "bg-ink text-paper",
  "Oportunidade": "bg-clay text-paper",
  "Sinal cultural": "bg-sand text-ink",
  "Tendência": "bg-muted text-ink",
};

export default function TagBadge({ tag }: { tag: string }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 ${MAP[tag] ?? "bg-muted text-ink"}`}>
      {tag}
    </span>
  );
}
