import { useEffect, useState } from "react";
import { api, type Report } from "../lib/api";
import type { Page } from "../App";

interface Props {
  navigate: (to: Page) => void;
}

const SEGMENTS = ["feminino", "masculino", "misto", "infantil"];
const REGIONS = ["brasil", "sudeste", "sul", "nordeste", "centro-oeste", "norte"];

export default function ReportsPage({ navigate: _navigate }: Props) {
  const [reports, setReports] = useState<Report[]>([]);
  const [title, setTitle] = useState("Relatório FashFind SS 2026");
  const [segment, setSegment] = useState("feminino");
  const [region, setRegion] = useState("brasil");
  const [generating, setGenerating] = useState(false);
  const [latestMd, setLatestMd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.reports.list().then(r => setReports(r.reports));
  }, []);

  const generate = async () => {
    if (!title.trim()) return;
    setGenerating(true);
    setLatestMd(null);
    setError(null);
    try {
      const res = await api.reports.create({ title, segment, region });
      setLatestMd(res.markdown);
      setReports(prev => [res.report, ...prev]);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const download = (md: string, name: string) => {
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name.replace(/\s+/g, "-").toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14">
      <div className="mb-10">
        <span className="eyebrow">Relatórios</span>
        <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">
          Exporte em <em className="italic">markdown</em>.
        </h1>
        <p className="mt-4 text-muted-foreground max-w-xl">
          Gere relatórios executivos com as tendências e insights mais recentes do radar.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_1fr] gap-12">
        <div>
          <div className="eyebrow mb-5">Novo relatório</div>
          <div className="space-y-4">
            <div>
              <label className="font-mono text-[11px] text-muted-foreground">Título</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="mt-1 w-full border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-clay"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-[11px] text-muted-foreground">Segmento</label>
                <select
                  value={segment}
                  onChange={e => setSegment(e.target.value)}
                  className="mt-1 w-full border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-clay"
                >
                  {SEGMENTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="font-mono text-[11px] text-muted-foreground">Região</label>
                <select
                  value={region}
                  onChange={e => setRegion(e.target.value)}
                  className="mt-1 w-full border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:border-clay"
                >
                  {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <button
              onClick={generate}
              disabled={generating || !title.trim()}
              className="bg-ink text-paper px-6 py-3 text-sm hover:bg-clay disabled:opacity-50 transition-colors"
            >
              {generating ? "Gerando relatório…" : "Gerar relatório"}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 border border-border font-mono text-[11px] text-red-500">✗ {error}</div>
          )}

          {latestMd && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="eyebrow">Pré-visualização</div>
                <button
                  onClick={() => download(latestMd, title)}
                  className="font-mono text-[11px] text-clay hover:text-ink uppercase tracking-widest"
                >
                  ↓ Baixar .md
                </button>
              </div>
              <pre className="bg-card border border-border p-4 font-mono text-[11px] leading-relaxed overflow-auto max-h-96 whitespace-pre-wrap">
                {latestMd}
              </pre>
            </div>
          )}
        </div>

        <div>
          <div className="eyebrow mb-5">Relatórios salvos</div>
          {reports.length === 0 ? (
            <div className="py-12 text-center font-mono text-sm text-muted-foreground border border-border">
              Nenhum relatório gerado ainda
            </div>
          ) : (
            <div className="border-t border-border">
              {reports.map(r => (
                <div key={r.id} className="border-b border-border py-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-display text-xl">{r.title}</div>
                    <div className="font-mono text-[11px] text-muted-foreground mt-1">
                      {r.segment} · {r.region} · {new Date(r.createdAt).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  <button
                    onClick={() => download(r.markdownContent, r.title)}
                    className="font-mono text-[11px] text-clay hover:text-ink whitespace-nowrap uppercase tracking-widest flex-shrink-0"
                  >
                    ↓ .md
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
