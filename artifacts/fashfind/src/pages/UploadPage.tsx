import { useState } from "react";
import { api } from "../lib/api";
import type { Page } from "../App";

interface Props {
  navigate: (to: Page) => void;
}

const EXAMPLE_ROWS = [
  { product_name: "Vestido Linho Midi", category: "Vestido", region: "sudeste", channel: "e-commerce", quantity_sold: 42, revenue_reais: 3780, event_date: "2026-05-15T00:00:00.000Z" },
  { product_name: "Blusa Cropped Crochê", category: "Blusa", region: "nordeste", channel: "shopee", quantity_sold: 28, revenue_reais: 1540, event_date: "2026-05-16T00:00:00.000Z" },
  { product_name: "Calça Wide-Leg Linho", category: "Calça", region: "sul", channel: "loja física", quantity_sold: 15, revenue_reais: 2250, event_date: "2026-05-17T00:00:00.000Z" },
];

export default function UploadPage({ navigate: _navigate }: Props) {
  const [json, setJson] = useState(JSON.stringify(EXAMPLE_ROWS, null, 2));
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ saved: number; errors: unknown[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async () => {
    setUploading(true);
    setResult(null);
    setError(null);
    try {
      const rows = JSON.parse(json);
      const res = await fetch("/api/upload/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro desconhecido");
      setResult(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14">
      <div className="mb-10">
        <span className="eyebrow">Upload de dados</span>
        <h1 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">
          Envie seus <em className="italic">dados de vendas</em>.
        </h1>
        <p className="mt-4 text-muted-foreground max-w-xl">
          Cole um array JSON com suas linhas de vendas. Os dados serão validados e salvos no banco para enriquecer o radar.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-12">
        <div>
          <div className="eyebrow mb-3">Dados JSON</div>
          <textarea
            value={json}
            onChange={e => setJson(e.target.value)}
            rows={20}
            className="w-full font-mono text-[12px] bg-card border border-border p-4 focus:outline-none focus:border-clay resize-none"
            placeholder="Cole seu array JSON aqui..."
          />
          <button
            onClick={upload}
            disabled={uploading}
            className="mt-4 bg-ink text-paper px-6 py-3 text-sm hover:bg-clay disabled:opacity-50 transition-colors"
          >
            {uploading ? "Enviando…" : "Enviar dados"}
          </button>

          {result && (
            <div className="mt-4 p-4 border border-border bg-card">
              <div className="font-mono text-[11px] text-clay">✓ {result.saved} linhas salvas com sucesso</div>
              {result.errors.length > 0 && (
                <div className="mt-2 font-mono text-[11px] text-muted-foreground">
                  {result.errors.length} linhas com erro — verifique o formato
                </div>
              )}
            </div>
          )}
          {error && (
            <div className="mt-4 p-4 border border-border font-mono text-[11px] text-red-500">✗ {error}</div>
          )}
        </div>

        <aside>
          <div className="border border-border p-6">
            <div className="eyebrow mb-4">Campos esperados</div>
            <div className="space-y-3 font-mono text-[11px]">
              {[
                { f: "product_name", t: "string", r: true },
                { f: "category", t: "string", r: true },
                { f: "region", t: "string", r: false },
                { f: "channel", t: "string", r: false },
                { f: "quantity_sold", t: "number", r: true },
                { f: "revenue_reais", t: "number", r: true },
                { f: "event_date", t: "ISO 8601", r: true },
              ].map(f => (
                <div key={f.f} className="flex justify-between gap-4">
                  <span className={f.r ? "text-foreground" : "text-muted-foreground"}>{f.f}</span>
                  <span className="text-clay">{f.t}</span>
                  <span className="text-muted-foreground">{f.r ? "obrigatório" : "opcional"}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] font-mono text-muted-foreground border-t border-border pt-4">
              Nenhum dado pessoal deve ser incluído. Os campos são validados com Zod antes de salvar.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
