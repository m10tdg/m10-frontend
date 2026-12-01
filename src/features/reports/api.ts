// src/features/reports/api.ts
// Reports produced by AI test runs (dashboard-service). Download links are short-lived signed URLs.
import { dashboardServiceApi } from "@/shared/lib/api";

export interface TestReport {
  id: string;
  project_id: string;
  project_name: string;
  run_id: string;
  run_url: string;
  run_source: string;
  status: string;
  severity: string | null;
  format: string;
  critical_count: number | null;
  warning_count: number | null;
  created_at: string;
  downloadUrl: string;
}

/** One page of reports, newest first; `hasMore` is found by asking for one extra row. */
export async function listTestReports(page: number, pageSize: number) {
  const response = await dashboardServiceApi.get<{ items: TestReport[] }>("/reports", {
    params: { limit: pageSize + 1, offset: (page - 1) * pageSize },
  });
  const items = response.data.items;
  return { items: items.slice(0, pageSize), hasMore: items.length > pageSize };
}
