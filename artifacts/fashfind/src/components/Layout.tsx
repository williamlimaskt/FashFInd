import type { Page } from "../App";

const navItems: { label: string; page: Page }[] = [
  { label: "Radar", page: "dashboard" },
  { label: "Tendências", page: "trends" },
  { label: "Insights", page: "insights" },
  { label: "Upload", page: "upload" },
  { label: "Relatórios", page: "reports" },
];

interface Props {
  page: Page;
  navigate: (to: Page) => void;
  children: React.ReactNode;
}

export default function Layout({ page, navigate, children }: Props) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-10">
            <button onClick={() => navigate("dashboard")} className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl leading-none">FashFind</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">BR</span>
            </button>
            <nav className="hidden md:flex items-center gap-7 text-sm">
              {navItems.map((item) => (
                <button
                  key={item.page}
                  onClick={() => navigate(item.page)}
                  className={`hover:text-clay transition-colors ${page === item.page ? "text-foreground font-medium" : "text-muted-foreground"}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("reports")}
              className="border border-ink/80 bg-ink px-4 py-2 text-sm text-paper hover:bg-ink/85 transition"
            >
              Exportar relatório
            </button>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
