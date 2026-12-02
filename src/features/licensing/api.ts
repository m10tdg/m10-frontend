// src/features/licensing/api.ts
// The signed-in workspace admin's licenses, and plan requests to the platform owners.
import { authServiceApi } from "@/shared/lib/api";
import { useUserStore } from "@/shared/stores/user-store";
import type { LicenseOverview, LicenseRequest, PublicPlan } from "@/entities/licensing";

const headers = () => ({ Authorization: `Bearer ${useUserStore.getState().token ?? ""}` });

export async function getLicenseOverview(): Promise<LicenseOverview> {
  const response = await authServiceApi.get<LicenseOverview>("/auth/admin/license", { headers: headers() });
  return response.data;
}

export async function requestPlan(body: { planId: string; seats?: number | null; message?: string }): Promise<LicenseRequest> {
  const response = await authServiceApi.post<{ request: LicenseRequest }>("/auth/admin/license/requests", body, {
    headers: headers(),
  });
  return response.data.request;
}

export async function withdrawPlanRequest(id: string): Promise<void> {
  await authServiceApi.post(`/auth/admin/license/requests/${id}/withdraw`, {}, { headers: headers() });
}

/** Plans offered on the public /pricing page (no sign-in needed). */
export async function listPublicPlans(): Promise<PublicPlan[]> {
  const response = await authServiceApi.get<{ items: PublicPlan[] }>("/public/plans");
  return response.data.items;
}
