import { useEffect, useState } from "react";
import { api, type Trend } from "../lib/api";
import type { Page } from "../App";
import Sparkline from "../components/Sparkline";
import MaturityBadge from "../components/MaturityBadge";

interface Props {
  navigate: (to: Page) => void;
}

const SEGMENTS = ["todos", "feminino", "masculino", "misto"];
const MATURITIES = ["todas", "Emergente", "Em crescimento", "Consolidada", "Saturada"];

export default function TrendsPage({ navigate: _navigate }: Props) {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState("todos");
  const [maturity, setMaturity] = useState("todas");

  useEffect(() => {
    setLoading(true);
    api.trends.list({
      segment: segment === "todos" ? undefined : segment,
      maturity: maturity === "todas" ? undefined : maturity,
      limit: 40,
    }).then(r => setTrends(r.trends)).finally(() => setLoading(false));
  }, [segment, maturity]);

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14">
      <div className="mb-10">
        <span className="eyebrow">Tendências</span>
        <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">
          Radar completo de <em className="italic">tendências</em>.
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-6 mb-10 pb-6 border-b border-border">
        <div className="flex items-center gap-3">
          <span className="eyebrow">Segmento</span>
          <div className="flex gap-1 border border-border">
            {SEGMENTS.map(s => (
              <button
                key={s}
                onClick={() => setSegment(s)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest ${segment === s ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="eyebrow">Maturidade</span>
          <div className="flex flex-wrap gap-1 border border-border">
            {MATURITIES.map(m => (
              <button
                key={m}
                onClick={() => setMaturity(m)}
                className={`px-3 py-1.5 font-mono text-[11px] ${maturity === m ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink"}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          {loading ? "…" : `${trends.length} tendências`}
        </span>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono text-sm text-muted-foreground animate-pulse">Carregando…</div>
      ) : (
        <div className="border border-border bg-border divide-y divide-border grid">
          {trends.map((t) => (
            <div key={t.id} className="bg-card grid grid-cols-[1fr_auto] md:grid-cols-[2fr_1fr_1fr_auto_auto] gap-4 items-center p-5">
              <div>
                <MaturityBadge maturity={t.maturity} />
                <div className="font-display text-xl mt-2">{t.name}</div>
                <div className="eyebrow mt-1">{t.category} · {t.attribute}</div>
              </div>
              <div className="hidden md:block text-sm text-muted-foreground">
                <div className="font-mono text-[11px] mb-1">Região</div>
                <div>{t.region}</div>
              </div>
              <div className="hidden md:block text-sm">
                <div className="font-mono text-[11px] mb-1 text-muted-foreground">Canal</div>
                <div>{t.channel}</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[11px] text-muted-foreground mb-1">Sinal</div>
                <div className="font-display text-3xl">{t.signalScore}</div>
                <div className={`font-mono text-[11px] ${t.deltaPercent >= 0 ? "text-clay" : "text-muted-foreground"}`}>
                  {t.deltaPercent >= 0 ? "▲" : "▼"} {Math.abs(t.deltaPercent)}%
                </div>
              </div>
              <Sparkline data={t.sparkData} positive={t.deltaPercent >= 0} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
