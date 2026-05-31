const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export interface Trend {
  id: string;
  name: string;
  category: string;
  attribute: string;
  segment: string;
  region: string;
  channel: string;
  maturity: string;
  signalScore: number;
  deltaPercent: number;
  confidenceScore: number;
  sparkData: number[];
  sources: string[];
  note: string | null;
  createdAt: string;
}

export interface Insight {
  id: string;
  trendTopicId: string | null;
  tag: string;
  title: string;
  body: string;
  whatIsHappening: string | null;
  whereItAppears: string | null;
  consumerBehavior: string | null;
  whyItMightBeHappening: string | null;
  suggestedActions: string[];
  sources: string[];
  consumptionScore: number | null;
  searchScore: number | null;
  socialScore: number | null;
  contextScore: number | null;
  saturationScore: number | null;
  confidenceScore: number | null;
  generatedByAi: boolean;
  validatedByZod: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  totalSignals: number;
  activeTrends: number;
  insights: number;
  averageConfidence: number;
  topTrends: Trend[];
}

export interface Report {
  id: string;
  title: string;
  segment: string;
  region: string;
  markdownContent: string;
  insightIds: string[];
  createdAt: string;
}

export const api = {
  dashboard: {
    summary: () => request<DashboardSummary>("/dashboard/summary"),
  },
  trends: {
    list: (params?: { segment?: string; region?: string; maturity?: string; limit?: number }) => {
      const qs = new URLSearchParams();
      if (params?.segment) qs.set("segment", params.segment);
      if (params?.region) qs.set("region", params.region);
      if (params?.maturity) qs.set("maturity", params.maturity);
      if (params?.limit) qs.set("limit", String(params.limit));
      return request<{ trends: Trend[]; total: number }>(`/trends?${qs}`);
    },
    get: (id: string) => request<Trend>(`/trends/${id}`),
  },
  insights: {
    list: (params?: { tag?: string; limit?: number }) => {
      const qs = new URLSearchParams();
      if (params?.tag) qs.set("tag", params.tag);
      if (params?.limit) qs.set("limit", String(params.limit));
      return request<{ insights: Insight[]; total: number }>(`/insights?${qs}`);
    },
    get: (id: string) => request<Insight>(`/insights/${id}`),
    generate: (body: { trendTopicId?: string; segment?: string; region?: string }) =>
      request<Insight>("/insights/generate", { method: "POST", body: JSON.stringify(body) }),
  },
  ingestion: {
    openMeteo: (region = "brasil") =>
      request<{ message: string; saved: number }>("/ingestion/open-meteo", {
        method: "POST",
        body: JSON.stringify({ region }),
      }),
    ibge: (region = "brasil") =>
      request<{ message: string; saved: number }>("/ingestion/ibge", {
        method: "POST",
        body: JSON.stringify({ region }),
      }),
    mercadoLivre: (keyword = "vestido linho", region = "brasil") =>
      request<{ message: string; saved: number }>("/ingestion/mercado-livre", {
        method: "POST",
        body: JSON.stringify({ keyword, region }),
      }),
  },
  reports: {
    list: () => request<{ reports: Report[] }>("/reports"),
    create: (body: { title: string; segment?: string; region?: string; insightIds?: string[] }) =>
      request<{ report: Report; markdown: string }>("/reports", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
};
