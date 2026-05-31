import { useEffect, useState } from "react";
import { api, type Insight } from "../lib/api";
import type { Page } from "../App";
import TagBadge from "../components/TagBadge";
import ScoreBar from "../components/ScoreBar";

interface Props {
  id: string;
  navigate: (to: Page) => void;
}

export default function InsightDetailPage({ id, navigate }: Props) {
  const [insight, setInsight] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.insights.get(id)
      .then(setInsight)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="mx-auto max-w-[1400px] px-6 py-20 text-center font-mono text-sm text-muted-foreground animate-pulse">
      Carregando insight…
    </div>
  );

  if (error || !insight) return (
    <div className="mx-auto max-w-[1400px] px-6 py-20 text-center">
      <div className="font-mono text-sm text-muted-foreground">Insight não encontrado</div>
      <button onClick={() => navigate("insights")} className="mt-4 font-mono text-[11px] text-clay">← Voltar</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14">
      <button
        onClick={() => navigate("insights")}
        className="font-mono text-[11px] text-muted-foreground hover:text-ink mb-10 inline-flex items-center gap-2"
      >
        ← Todos os insights
      </button>

      <div className="grid lg:grid-cols-[1fr_380px] gap-12 lg:gap-16">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <TagBadge tag={insight.tag} />
            {insight.generatedByAi && (
              <span className="font-mono text-[10px] border border-border px-2 py-0.5 text-muted-foreground">Gerado por IA</span>
            )}
          </div>

          <h1 className="font-display text-4xl lg:text-5xl leading-tight tracking-tight">{insight.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{insight.body}</p>

          <div className="mt-12 space-y-8">
            {[
              { label: "O que está acontecendo", text: insight.whatIsHappening },
              { label: "Onde aparece com mais força", text: insight.whereItAppears },
              { label: "Como o consumidor parece se comportar", text: insight.consumerBehavior },
              { label: "Por que pode estar acontecendo", text: insight.whyItMightBeHappening },
            ].filter(s => s.text).map(s => (
              <div key={s.label} className="border-l-2 border-clay pl-5">
                <div className="eyebrow mb-2">{s.label}</div>
                <p className="text-base leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>

          {insight.suggestedActions && (insight.suggestedActions as string[]).length > 0 && (
            <div className="mt-12 p-6 border border-border bg-card">
              <div className="eyebrow mb-4">Ações qualitativas sugeridas</div>
              <ul className="space-y-3">
                {(insight.suggestedActions as string[]).map((a, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-[11px] text-clay mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-sm leading-relaxed">{a}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-[10px] text-muted-foreground border-t border-border pt-4">
                Estas sugestões são orientações qualitativas. Não representam previsão de vendas ou recomendação de volume de produção.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-8">
          <div className="border border-border p-6">
            <div className="eyebrow mb-5">Scores de sinal</div>
            <div className="space-y-4">
              <ScoreBar label="Confiança" value={insight.confidenceScore ?? 0} accent />
              <ScoreBar label="Consumo" value={insight.consumptionScore ?? 0} />
              <ScoreBar label="Busca" value={insight.searchScore ?? 0} />
              <ScoreBar label="Social" value={insight.socialScore ?? 0} />
              <ScoreBar label="Contexto" value={insight.contextScore ?? 0} />
              <ScoreBar label="Saturação" value={insight.saturationScore ?? 0} />
            </div>
          </div>

          {insight.sources && (insight.sources as string[]).length > 0 && (
            <div className="border border-border p-6">
              <div className="eyebrow mb-4">Fontes de dados</div>
              <div className="flex flex-wrap gap-2">
                {(insight.sources as string[]).map(s => (
                  <span key={s} className="border border-border px-2 py-1 font-mono text-[11px]">{s}</span>
                ))}
              </div>
            </div>
          )}

          <div className="border border-border p-6 space-y-3 font-mono text-[11px]">
            <div className="eyebrow mb-2">Metadados</div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gerado por</span>
              <span>{insight.generatedByAi ? "Inteligência Artificial" : "Template local"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Validado</span>
              <span className="text-clay">{insight.validatedByZod ? "Sim (Zod)" : "Não"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Criado em</span>
              <span>{new Date(insight.createdAt).toLocaleDateString("pt-BR")}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
