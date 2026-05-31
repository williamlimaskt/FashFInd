import { useEffect, useState } from "react";
import { api, type DashboardSummary, type Insight } from "../lib/api";
import type { Page } from "../App";
import Sparkline from "../components/Sparkline";
import MaturityBadge from "../components/MaturityBadge";
import TagBadge from "../components/TagBadge";
import heroImg from "@/assets/hero.jpg";

const REGIONS = [
  { name: "Sudeste", share: "34%" },
  { name: "Sul", share: "21%" },
  { name: "Nordeste", share: "23%" },
  { name: "Centro-Oeste", share: "12%" },
  { name: "Norte", share: "10%" },
];

interface Props {
  navigate: (to: Page, extra?: { insightId?: string }) => void;
}

export default function DashboardPage({ navigate }: Props) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ingesting, setIngesting] = useState<string | null>(null);
  const [ingestMsg, setIngestMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.dashboard.summary(), api.insights.list({ limit: 3 })])
      .then(([s, i]) => {
        setSummary(s);
        setInsights(i.insights);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const runIngestion = async (source: "open-meteo" | "ibge" | "mercado-livre") => {
    setIngesting(source);
    setIngestMsg(null);
    try {
      let res: { message: string; saved: number };
      if (source === "open-meteo") res = await api.ingestion.openMeteo();
      else if (source === "ibge") res = await api.ingestion.ibge();
      else res = await api.ingestion.mercadoLivre();
      setIngestMsg(`✓ ${res.message} — ${res.saved} sinais salvos`);
    } catch (e: unknown) {
      setIngestMsg(`✗ Erro: ${(e as Error).message}`);
    } finally {
      setIngesting(null);
    }
  };

  if (loading) return (
    <div className="mx-auto max-w-[1400px] px-6 py-20 text-center">
      <div className="font-mono text-sm text-muted-foreground animate-pulse">Carregando radar…</div>
    </div>
  );

  if (error) return (
    <div className="mx-auto max-w-[1400px] px-6 py-20 text-center">
      <div className="font-mono text-sm text-muted-foreground">API offline — verifique o servidor</div>
      <div className="mt-2 font-mono text-[11px] text-clay">{error}</div>
    </div>
  );

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="px-6 lg:px-10 py-14 lg:py-20 flex flex-col justify-between gap-12">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <span className="eyebrow">Radar · SS 2026</span>
                <span className="h-px w-12 bg-border" />
                <span className="eyebrow">Dados em tempo real</span>
              </div>
              <h1 className="font-display text-[clamp(2.4rem,5.5vw,5rem)] leading-[0.95] tracking-tight">
                Dados de consumo<br />transformados em<br />
                <em className="text-clay not-italic font-display italic">inteligência de moda.</em>
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Entenda quais peças, cores, estilos e comportamentos estão ganhando força no mercado brasileiro.
              </p>
            </div>

            {summary && (
              <div className="grid grid-cols-3 gap-px bg-border border border-border">
                {[
                  { k: "Sinais monitorados", v: summary.totalSignals.toLocaleString("pt-BR"), s: "Multi-fonte" },
                  { k: "Tendências ativas", v: String(summary.activeTrends), s: "No radar" },
                  { k: "Confiança média", v: `${summary.averageConfidence}%`, s: "Validado" },
                ].map((s) => (
                  <div key={s.k} className="bg-background p-5">
                    <div className="eyebrow mb-2">{s.k}</div>
                    <div className="font-display text-4xl leading-none">{s.v}</div>
                    <div className="mt-2 font-mono text-[11px] text-clay">{s.s}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative overflow-hidden border-l border-border min-h-[480px] lg:min-h-full">
            <img src={heroImg} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-paper/40 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 bg-paper/95 backdrop-blur p-4 border border-border">
              <div className="eyebrow mb-2">Ingestão de dados</div>
              <div className="flex flex-wrap gap-2">
                {(["open-meteo", "ibge", "mercado-livre"] as const).map((src) => (
                  <button
                    key={src}
                    onClick={() => runIngestion(src)}
                    disabled={!!ingesting}
                    className="font-mono text-[11px] border border-border px-3 py-1.5 hover:bg-ink hover:text-paper disabled:opacity-50 transition-colors"
                  >
                    {ingesting === src ? "…" : src}
                  </button>
                ))}
              </div>
              {ingestMsg && (
                <div className={`mt-2 font-mono text-[11px] ${ingestMsg.startsWith("✓") ? "text-clay" : "text-red-500"}`}>
                  {ingestMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trend Grid */}
      {summary && summary.topTrends.length > 0 && (
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 lg:py-20">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="eyebrow">01 — Tendências em destaque</span>
                <h2 className="font-display text-4xl lg:text-5xl mt-3 tracking-tight">
                  O que está ganhando força <em className="italic">agora</em>.
                </h2>
              </div>
              <button
                onClick={() => navigate("trends")}
                className="hidden md:block font-mono text-[11px] uppercase tracking-widest text-clay hover:text-ink"
              >
                Ver todas →
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
              {summary.topTrends.map((t) => (
                <article key={t.id} className="bg-card flex flex-col p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <MaturityBadge maturity={t.maturity} />
                    <span className={`font-mono text-[11px] ${t.deltaPercent >= 0 ? "text-clay" : "text-muted-foreground"}`}>
                      {t.deltaPercent >= 0 ? "▲" : "▼"} {Math.abs(t.deltaPercent)}%
                    </span>
                  </div>
                  <div className="eyebrow">{t.attribute}</div>
                  <h3 className="font-display text-xl leading-tight mt-1 flex-1">{t.name}</h3>
                  {t.note && <p className="text-sm text-muted-foreground mt-2">{t.note}</p>}
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <div className="eyebrow">Sinal</div>
                      <div className="font-display text-3xl leading-none">{t.signalScore}</div>
                    </div>
                    <Sparkline data={t.sparkData} positive={t.deltaPercent >= 0} />
                  </div>
                  <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-y-1.5 font-mono text-[11px]">
                    <span className="text-muted-foreground">Região</span><span className="text-right">{t.region}</span>
                    <span className="text-muted-foreground">Canal</span><span className="text-right truncate">{t.channel}</span>
                    <span className="text-muted-foreground">Confiança</span>
                    <span className="text-right flex items-center justify-end gap-1.5">
                      <span className="inline-block w-10 h-1 bg-border relative">
                        <span className="absolute inset-y-0 left-0 bg-clay" style={{ width: `${t.confidenceScore}%` }} />
                      </span>
                      {t.confidenceScore}%
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Regional + Insights */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 lg:py-20 grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16">
          <div>
            <span className="eyebrow">02 — Mapa regional</span>
            <h2 className="font-display text-4xl lg:text-5xl mt-3 tracking-tight">
              Onde o sinal <em className="italic">acontece</em>.
            </h2>
            <div className="mt-10 space-y-5">
              {REGIONS.map((r, i) => (
                <div key={r.name}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="font-display text-xl">{r.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{r.share} do volume</span>
                  </div>
                  <div className="relative h-2 bg-muted overflow-hidden">
                    <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${90 - i * 15}%` }} />
                    <div className="absolute inset-y-0 bg-clay" style={{ left: `${86 - i * 15}%`, width: "4%" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="eyebrow">03 — Insights recentes</span>
                <h2 className="font-display text-4xl lg:text-5xl mt-3 tracking-tight">
                  Sinais com <em className="italic">explicação</em>.
                </h2>
              </div>
              <button
                onClick={() => navigate("insights")}
                className="font-mono text-[11px] uppercase tracking-widest text-clay hover:text-ink"
              >Ver todos</button>
            </div>

            <div className="border-t border-border">
              {insights.map((ins, i) => (
                <article
                  key={ins.id}
                  onClick={() => navigate("insight-detail", { insightId: ins.id })}
                  className="border-b border-border py-5 flex gap-6 group hover:bg-muted/30 transition-colors cursor-pointer -mx-3 px-3"
                >
                  <div className="font-mono text-[11px] text-muted-foreground pt-1 w-8">0{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <TagBadge tag={ins.tag} />
                    </div>
                    <h3 className="font-display text-xl leading-snug group-hover:text-clay transition-colors">{ins.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{ins.body}</p>
                  </div>
                  <div className="hidden sm:flex items-center text-clay opacity-0 group-hover:opacity-100 transition-opacity">→</div>
                </article>
              ))}
            </div>

            <button
              onClick={() => navigate("insights")}
              className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-ink"
            >
              Ver todos os insights →
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
