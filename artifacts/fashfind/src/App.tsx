import { useState } from "react";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import TrendsPage from "./pages/TrendsPage";
import InsightsPage from "./pages/InsightsPage";
import InsightDetailPage from "./pages/InsightDetailPage";
import UploadPage from "./pages/UploadPage";
import ReportsPage from "./pages/ReportsPage";

export type Page = "dashboard" | "trends" | "insights" | "insight-detail" | "upload" | "reports";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [selectedInsightId, setSelectedInsightId] = useState<string | null>(null);

  const navigate = (to: Page, extra?: { insightId?: string }) => {
    if (extra?.insightId) setSelectedInsightId(extra.insightId);
    setPage(to);
    window.scrollTo(0, 0);
  };

  return (
    <Layout page={page} navigate={navigate}>
      {page === "dashboard" && <DashboardPage navigate={navigate} />}
      {page === "trends" && <TrendsPage navigate={navigate} />}
      {page === "insights" && <InsightsPage navigate={navigate} />}
      {page === "insight-detail" && selectedInsightId && (
        <InsightDetailPage id={selectedInsightId} navigate={navigate} />
      )}
      {page === "upload" && <UploadPage navigate={navigate} />}
      {page === "reports" && <ReportsPage navigate={navigate} />}
    </Layout>
  );
}
