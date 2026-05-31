import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/hero.jpg";
import linhoImg from "@/assets/trend-linho.jpg";
import alfaiatariaImg from "@/assets/trend-alfaiataria.jpg";
import crocheImg from "@/assets/trend-croche.jpg";
import fitnessImg from "@/assets/trend-fitness.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FashFind — Radar de consumo para moda brasileira" },
      { name: "description", content: "Cruze vendas, busca, social e clima para revelar tendências, oportunidades e sinais de consumo no setor de moda brasileiro." },
      { property: "og:title", content: "FashFind — Radar de consumo para moda" },
      { property: "og:description", content: "Cruze vendas, busca, social e clima para revelar tendências, oportunidades e sinais." },
      { property: "og:image", content: heroImg },
    ],
  }),
  component: Home,
});

// ─────────────────────────────────────────────────────────────
// Mock data — feels like a real radar
// ─────────────────────────────────────────────────────────────

type Maturity = "Emergente" | "Em crescimento" | "Consolidada" | "Saturada" | "Em queda";

const trends: {
  id: string;
  name: string;
  category: string;
  attribute: string;
  signal: number;
  delta: number;
  maturity: Maturity;
  region: string;
  channel: string;
  confidence: number;
  spark: number[];
  image: string;
  note: string;
}[] = [
  {
    id: "01",
    name: "Linho tons naturais",
    category: "Vestido / Conjunto",
    attribute: "Tecido · Cor terrosa",
    signal: 92,
    delta: 38,
    maturity: "Em crescimento",
    region: "Sudeste · Sul",
    channel: "Instagram · Busca",
    confidence: 88,
    spark: [12, 18, 22, 29, 34, 41, 55, 68, 74, 82, 88, 92],
    image: linhoImg,
    note: "Aumento consistente de 38% em buscas e recorrência visual em canais de inspiração.",
  },
  {
    id: "02",
    name: "Alfaiataria oversized chocolate",
    category: "Blazer / Calça",
    attribute: "Silhueta · Cor profunda",
    signal: 81,
    delta: 24,
    maturity: "Consolidada",
    region: "Sudeste",
    channel: "Marketplace · Pinterest",
    confidence: 91,
    spark: [40, 45, 52, 58, 61, 65, 70, 72, 75, 78, 80, 81],
    image: alfaiatariaImg,
    note: "Marrom chocolate substitui o preto em peças de trabalho descontraído.",
  },
  {
    id: "03",
    name: "Crochê artesanal off-white",
    category: "Top / Cardigan",
    attribute: "Textura · Detalhe",
    signal: 74,
    delta: 19,
    maturity: "Emergente",
    region: "Nordeste · Sudeste",
    channel: "TikTok · Shopee",
    confidence: 72,
    spark: [8, 11, 14, 19, 26, 32, 41, 48, 55, 62, 68, 74],
    image: crocheImg,
    note: "Forte tração entre 18–28 com associação a moda autoral nordestina.",
  },
  {
    id: "04",
    name: "Fitness escultural verde militar",
    category: "Legging / Top",
    attribute: "Performance · Cor",
    signal: 67,
    delta: -6,
    maturity: "Saturada",
    region: "Centro-Oeste · Sudeste",
    channel: "E-commerce próprio",
    confidence: 84,
    spark: [55, 62, 70, 76, 80, 78, 76, 74, 72, 70, 68, 67],
    image: fitnessImg,
    note: "Categoria forte mas com sinais de saturação; oportunidade em paleta arenosa.",
  },
];

const regions = [
  { name: "Sudeste", value: 92, share: "34%" },
  { name: "Sul", value: 78, share: "21%" },
  { name: "Nordeste", value: 71, share: "23%" },
  { name: "Centro-Oeste", value: 58, share: "12%" },
  { name: "Norte", value: 44, share: "10%" },
];

const insights = [
  {
    tag: "Oportunidade",
    title: "Linho e viscose ganham espaço sobre algodão pesado",
    body: "Em coleções resort, peças leves crescem 41% no Sudeste enquanto algodão de gramatura alta recua 12%.",
    sources: ["Vendas internas", "Busca Google", "Pinterest BR"],
  },
  {
    tag: "Alerta",
    title: "Saturação de cropped básico em marketplace",
    body: "Volume estável, mas preço médio caiu 18% nos últimos 60 dias — competição em escalada.",
    sources: ["Mercado Livre", "Shopee", "Catálogo interno"],
  },
  {
    tag: "Sinal cultural",
    title: "Estética 'brasilidade contemporânea' acelera",
    body: "Referências a renda renascença, crochê e tons terrosos somam 2.3M de menções em 30 dias.",
    sources: ["TikTok", "Instagram", "Editoriais"],
  },
];

// ─────────────────────────────────────────────────────────────

function Sparkline({ data, positive = true }: { data: number[]; positive?: boolean }) {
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
    <svg viewBox={`0 0 ${w} ${h}`} className="spark w-[120px] h-9">
      <polyline
        points={pts}
        stroke={positive ? "var(--clay)" : "var(--muted-foreground)"}
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}

function MaturityDot({ m }: { m: Maturity }) {
  const map: Record<Maturity, string> = {
    Emergente: "bg-clay/30 text-ink",
    "Em crescimento": "bg-clay text-paper",
    Consolidada: "bg-ink text-paper",
    Saturada: "bg-sand text-ink",
    "Em queda": "bg-muted text-muted-foreground",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest ${map[m]}`}>
      <span className="size-1 rounded-full bg-current" />
      {m}
    </span>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-10">
            <a href="/" className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl leading-none">FashFind</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">BR</span>
            </a>
            <nav className="hidden md:flex items-center gap-7 text-sm">
              {["Radar", "Tendências", "Mapa Regional", "Comparador", "Relatórios"].map((l, i) => (
                <a key={l} href="#" className={`hover:text-clay transition-colors ${i === 0 ? "text-foreground" : "text-muted-foreground"}`}>
                  {l}
                </a>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <span className="font-mono text-[11px]">Buscar tendência, cor, peça…</span>
              <kbd className="ml-6 font-mono text-[10px] text-muted-foreground/70">⌘K</kbd>
            </div>
            <button className="border border-ink/80 bg-ink px-4 py-2 text-sm text-paper hover:bg-ink/85 transition">
              Solicitar demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero / radar header */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="px-6 lg:px-10 py-14 lg:py-20 flex flex-col justify-between gap-12">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <span className="eyebrow">Radar · SS 2026</span>
                <span className="h-px w-12 bg-border" />
                <span className="eyebrow">Atualizado há 2h</span>
              </div>
              <h1 className="font-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.95] tracking-tight text-balance">
                Dados de consumo<br/>
                transformados em<br/>
                <em className="text-clay not-italic font-display italic">inteligência de moda.</em>
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Entenda quais peças, cores, estilos e comportamentos estão ganhando força no mercado brasileiro — por região, canal e contexto.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <button className="bg-ink text-paper px-6 py-3.5 text-sm hover:bg-clay transition-colors">
                  Acessar o radar →
                </button>
                <button className="border border-ink/80 px-6 py-3.5 text-sm hover:bg-ink hover:text-paper transition-colors">
                  Ver exemplos de insight
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-px bg-border border border-border">
              {[
                { k: "Sinais monitorados", v: "1.248", s: "+12% sem" },
                { k: "Tendências ativas", v: "84", s: "23 emergentes" },
                { k: "Confiança média", v: "87%", s: "Multi-fonte" },
              ].map((s) => (
                <div key={s.k} className="bg-background p-5">
                  <div className="eyebrow mb-2">{s.k}</div>
                  <div className="font-display text-4xl leading-none">{s.v}</div>
                  <div className="mt-2 font-mono text-[11px] text-clay">{s.s}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden border-l border-border min-h-[560px] lg:min-h-full">
            <img src={heroImg} alt="Editorial de moda brasileira" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1280} />
            <div className="absolute inset-0 bg-gradient-to-t from-paper/40 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 bg-paper/95 backdrop-blur p-5 border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="eyebrow">Tendência em destaque</span>
                <MaturityDot m="Em crescimento" />
              </div>
              <div className="font-display text-2xl leading-tight">Paleta deserto — terracota, sand e marrom-âmbar</div>
              <div className="mt-3 flex items-center gap-2">
                {["#C2956B", "#A0522D", "#E8C07A", "#6B3A2A", "#D4A574"].map((c) => (
                  <span key={c} className="size-6 border border-ink/10" style={{ background: c }} />
                ))}
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">+41% buscas / 30d</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter strip */}
      <section className="border-b border-border bg-muted/40">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-4 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
          <span className="eyebrow">Filtros ativos</span>
          {[
            ["Segmento", "Feminino"],
            ["Região", "Brasil — todas"],
            ["Período", "Últimos 30 dias"],
            ["Canal", "Todos"],
            ["Faixa de preço", "R$ 80 — 400"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center gap-2">
              <span className="text-muted-foreground">{k}:</span>
              <span className="font-medium underline underline-offset-4 decoration-clay decoration-2">{v}</span>
            </div>
          ))}
          <button className="ml-auto font-mono text-[11px] uppercase tracking-widest text-clay hover:text-ink">+ Ajustar filtros</button>
        </div>
      </section>

      {/* Trend grid */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="eyebrow">01 — Radar de tendências</span>
              <h2 className="font-display text-5xl lg:text-6xl mt-3 tracking-tight">
                O que está ganhando força <em className="italic">agora</em>.
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-1 border border-border bg-card">
              {["Grade", "Lista", "Kanban"].map((v, i) => (
                <button key={v} className={`px-3.5 py-2 text-xs font-mono uppercase tracking-widest ${i === 0 ? "bg-ink text-paper" : "text-muted-foreground hover:text-ink"}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
            {trends.map((t) => (
              <article key={t.id} className="group bg-card flex flex-col">
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  <img
                    src={t.image}
                    alt={t.name}
                    loading="lazy"
                    width={1024}
                    height={1280}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="bg-paper/95 px-2 py-0.5 font-mono text-[10px]">N° {t.id}</span>
                    <MaturityDot m={t.maturity} />
                  </div>
                  <div className="absolute bottom-3 right-3 bg-paper/95 px-2 py-1 font-mono text-[11px]">
                    <span className={t.delta >= 0 ? "text-clay" : "text-muted-foreground"}>
                      {t.delta >= 0 ? "▲" : "▼"} {Math.abs(t.delta)}%
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="eyebrow">{t.attribute}</div>
                  <h3 className="font-display text-2xl leading-tight mt-2">{t.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2 flex-1">{t.note}</p>

                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <div className="eyebrow">Força do sinal</div>
                      <div className="font-display text-3xl leading-none mt-1">{t.signal}</div>
                    </div>
                    <Sparkline data={t.spark} positive={t.delta >= 0} />
                  </div>

                  <div className="mt-5 pt-4 border-t border-border grid grid-cols-2 gap-y-2 font-mono text-[11px]">
                    <span className="text-muted-foreground">Região</span><span className="text-right">{t.region}</span>
                    <span className="text-muted-foreground">Canal</span><span className="text-right">{t.channel}</span>
                    <span className="text-muted-foreground">Confiança</span>
                    <span className="text-right flex items-center justify-end gap-1.5">
                      <span className="inline-block w-10 h-1 bg-border relative">
                        <span className="absolute inset-y-0 left-0 bg-clay" style={{ width: `${t.confidence}%` }} />
                      </span>
                      {t.confidence}%
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Regional + Insights */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 lg:py-20 grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16">
          {/* Regional */}
          <div>
            <span className="eyebrow">02 — Mapa regional</span>
            <h2 className="font-display text-4xl lg:text-5xl mt-3 tracking-tight">
              Onde o sinal <em className="italic">acontece</em>.
            </h2>
            <p className="mt-4 text-muted-foreground max-w-md">
              Intensidade de consumo, busca e menção social cruzados com clima e calendário regional.
            </p>

            <div className="mt-10 space-y-5">
              {regions.map((r) => (
                <div key={r.name}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="font-display text-xl">{r.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{r.share} do volume</span>
                  </div>
                  <div className="relative h-2 bg-muted overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-ink"
                      style={{ width: `${r.value}%` }}
                    />
                    <div
                      className="absolute inset-y-0 bg-clay"
                      style={{ left: `${r.value - 4}%`, width: "4%" }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 p-5 border border-border bg-card">
              <div className="eyebrow mb-2">Comparador rápido</div>
              <div className="font-display text-xl leading-snug">
                Vestido midi linho — <span className="text-clay">Sul 1.4×</span> mais intenso que <span className="underline underline-offset-4">Sudeste</span>.
              </div>
              <button className="mt-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-ink">
                Abrir comparador →
              </button>
            </div>
          </div>

          {/* Insights */}
          <div>
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="eyebrow">03 — Insights recentes</span>
                <h2 className="font-display text-4xl lg:text-5xl mt-3 tracking-tight">
                  Sinais com <em className="italic">explicação</em>.
                </h2>
              </div>
              <button className="font-mono text-[11px] uppercase tracking-widest text-clay hover:text-ink">Ver todos</button>
            </div>

            <div className="border-t border-border">
              {insights.map((ins, i) => (
                <article key={i} className="border-b border-border py-6 flex gap-6 group hover:bg-muted/30 transition-colors -mx-3 px-3">
                  <div className="font-mono text-[11px] text-muted-foreground pt-1 w-10">0{i + 1}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 ${
                        ins.tag === "Alerta" ? "bg-ink text-paper" : ins.tag === "Oportunidade" ? "bg-clay text-paper" : "bg-sand text-ink"
                      }`}>
                        {ins.tag}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">há {i + 1}h</span>
                    </div>
                    <h3 className="font-display text-2xl leading-snug group-hover:text-clay transition-colors">{ins.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground max-w-2xl">{ins.body}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                      <span>Fontes:</span>
                      {ins.sources.map((s) => (
                        <span key={s} className="border border-border px-2 py-0.5">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center text-clay text-2xl pr-2 opacity-0 group-hover:opacity-100 transition-opacity">→</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border bg-sand/40">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-20">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1">
              <span className="eyebrow">04 — Como funciona</span>
              <h2 className="font-display text-5xl mt-3 tracking-tight">
                Um copiloto de decisão para criação, marketing e comercial.
              </h2>
            </div>
            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-px bg-border border border-border">
              {[
                { n: "01", t: "Conecte seus dados", d: "CSV de vendas, catálogo e canais. Ou comece com base simulada realista." },
                { n: "02", t: "Cruzamos com sinais externos", d: "Busca, redes sociais, marketplaces, clima e calendário regional brasileiro." },
                { n: "03", t: "Tendências com explicação", d: "Cada card mostra força, maturidade, região, canal, fontes e nível de confiança." },
                { n: "04", t: "Decisões mais rápidas", d: "Filtros por nicho, comparador e exportação de relatório executivo." },
              ].map((s) => (
                <div key={s.n} className="bg-background p-7">
                  <div className="font-mono text-[11px] text-clay">{s.n}</div>
                  <div className="font-display text-2xl mt-3">{s.t}</div>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-end">
          <div>
            <span className="eyebrow">Comece o radar</span>
            <h2 className="font-display text-5xl lg:text-7xl mt-4 tracking-tight leading-[0.95]">
              Pare de decidir<br/>coleção no <em className="italic text-clay">feeling</em>.
            </h2>
          </div>
          <div className="lg:pl-12 lg:border-l border-border">
            <p className="text-lg text-muted-foreground max-w-md">
              Solicite uma demonstração com dados do seu segmento. Configuramos o radar inicial em até 48h.
            </p>
            <form className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md">
              <input
                type="email"
                placeholder="seu@email.com.br"
                className="flex-1 bg-transparent border border-ink/80 px-4 py-3.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-clay"
              />
              <button className="bg-ink text-paper px-6 py-3.5 text-sm hover:bg-clay transition-colors whitespace-nowrap">
                Solicitar demo
              </button>
            </form>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground">Sem cartão · Setup guiado · Dados do seu segmento</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-paper">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-14 grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="font-display text-3xl">FashFind</div>
            <p className="mt-3 text-sm text-paper/70 max-w-sm">
              Inteligência de consumo para moda brasileira. Feita para confecções, marcas e lojistas que decidem com dados.
            </p>
          </div>
          {[
            { t: "Produto", l: ["Radar", "Tendências", "Mapa", "Comparador", "Relatórios"] },
            { t: "Empresa", l: ["Sobre", "Manifesto", "Imprensa", "Contato"] },
          ].map((c) => (
            <div key={c.t}>
              <div className="eyebrow text-paper/60">{c.t}</div>
              <ul className="mt-4 space-y-2 text-sm">
                {c.l.map((x) => <li key={x}><a href="#" className="hover:text-clay">{x}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-paper/10">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-paper/50">
            <span>© 2026 FashFind · São Paulo, BR</span>
            <span>v3.0 · Última atualização do índice há 2h</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
