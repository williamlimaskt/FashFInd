import { useEffect, useState } from "react";
import { api, type Insight, type Trend } from "../lib/api";
import type { Page } from "../App";
import TagBadge from "../components/TagBadge";

interface Props {
  navigate: (to: Page, extra?: { insightId?: string }) => void;
}

const TAGS = ["todos", "Oportunidade", "Alerta", "Sinal cultural", "Tendência"];

export default function InsightsPage({ navigate }: Props) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [tag, setTag] = useState("todos");
  const [generating, setGenerating] = useState(false);
  const [genMsg, setGenMsg] = useState<string | null>(null);
  const [selectedTrendId, setSelectedTrendId] = useState<string>("");

  const load = () => {
    setLoading(true);
    api.insights.list({ tag: tag === "todos" ? undefined : tag, limit: 30 })
      .then(r => setInsights(r.insights))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.trends.list({ limit: 20 }).then(r => setTrends(r.trends));
  }, []);

  useEffect(() => { load(); }, [tag]);

  const generate = async () => {
    setGenerating(true);
    setGenMsg(null);
    try {
      await api.insights.generate({
        trendTopicId: selectedTrendId || undefined,
        segment: "feminino",
        region: "brasil",
      });
      setGenMsg("✓ Insight gerado com sucesso");
      load();
    } catch (e: unknown) {
      setGenMsg(`✗ ${(e as Error).message}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14">
      <div className="mb-10">
        <span className="eyebrow">Insights</span>
        <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">
          Sinais com <em className="italic">explicação</em>.
        </h1>
      </div>

      <div className="flex flex-wrap items-start gap-6 mb-10 pb-6 border-b border-border">
        <div className="flex flex-wrap gap-1 border border-border">
          {TAGS.map(t => (
            <button
              key={t}
              onClick={() => setTag(t)}
              className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest ${tag === t ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3 flex-wrap">
          <select
            value={selectedTrendId}
            onChange={e => setSelectedTrendId(e.target.value)}
            className="border border-border bg-background px-3 py-1.5 font-mono text-[11px] text-muted-foreground focus:outline-none focus:border-clay"
          >
            <option value="">— tendência mais forte —</option>
            {trends.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button
            onClick={generate}
            disabled={generating}
            className="bg-ink text-paper px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest hover:bg-clay disabled:opacity-50 transition-colors"
          >
            {generating ? "Gerando…" : "Gerar insight"}
          </button>
        </div>
      </div>

      {genMsg && (
        <div className={`mb-6 p-3 border border-border font-mono text-[11px] ${genMsg.startsWith("✓") ? "text-clay" : "text-red-500"}`}>
          {genMsg}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center font-mono text-sm text-muted-foreground animate-pulse">Carregando…</div>
      ) : (
        <div className="border-t border-border">
          {insights.map((ins, i) => (
            <article
              key={ins.id}
              onClick={() => navigate("insight-detail", { insightId: ins.id })}
              className="border-b border-border py-6 flex gap-6 group hover:bg-muted/30 transition-colors cursor-pointer -mx-3 px-3"
            >
              <div className="font-mono text-[11px] text-muted-foreground pt-1 w-8 flex-shrink-0">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <TagBadge tag={ins.tag} />
                  {ins.generatedByAi && (
                    <span className="font-mono text-[10px] text-muted-foreground border border-border px-1.5 py-0.5">IA</span>
                  )}
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Confiança {ins.confidenceScore ?? 0}%
                  </span>
                </div>
                <h3 className="font-display text-2xl leading-snug group-hover:text-clay transition-colors">{ins.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{ins.body}</p>
                {ins.sources && ins.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-muted-foreground">
                    {(ins.sources as string[]).map(s => (
                      <span key={s} className="border border-border px-2 py-0.5">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="hidden sm:flex items-center text-clay text-xl opacity-0 group-hover:opacity-100 transition-opacity">→</div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
