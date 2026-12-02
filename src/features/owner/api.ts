// src/features/owner/api.ts
import { authServiceApi, backendServiceApi } from "@/shared/lib/api";
import { getApiErrorStatus } from "@/shared/lib/apiError";
import { useOwnerStore } from "@/shared/stores/owner-store";
import type { ContactMessage } from "@/entities/contact";
import type { BlogPost, BlogPostPayload, BlogStatus } from "@/entities/blog";
import type { LicenseInput, LicenseRequest, OwnerLicense, OwnerPlan, PlanInput } from "@/entities/licensing";
import type {
  CreateOwnerPayload,
  CreateTenantPayload,
  CreateTenantResponse,
  OwnerLoginResponse,
  OwnerSummary,
  TenantSummary,
} from "@/entities/auth";

function ownerHeaders() {
  return { Authorization: `Bearer ${useOwnerStore.getState().token}` };
}

// Ends the owner session when the server rejects the token, so the route guard
// sends the owner back to the sign-in page.
async function withOwnerSession<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (getApiErrorStatus(error) === 401) useOwnerStore.getState().logout();
    throw error;
  }
}

export async function ownerSignIn(email: string, password: string): Promise<OwnerLoginResponse> {
  const response = await authServiceApi.post<OwnerLoginResponse>("/owner/login", {
    email,
    password,
  });
  return response.data;
}

export function listTenants(): Promise<TenantSummary[]> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.get<{ items: TenantSummary[] }>("/owner/tenants", {
      headers: ownerHeaders(),
    });
    return response.data.items;
  });
}

export function createTenant(payload: CreateTenantPayload): Promise<CreateTenantResponse> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.post<CreateTenantResponse>("/owner/tenants", payload, {
      headers: ownerHeaders(),
    });
    return response.data;
  });
}

export function listOwners(): Promise<OwnerSummary[]> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.get<{ items: OwnerSummary[] }>("/owner/owners", {
      headers: ownerHeaders(),
    });
    return response.data.items;
  });
}

export function createOwner(payload: CreateOwnerPayload): Promise<OwnerSummary> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.post<{ owner: OwnerSummary }>("/owner/owners", payload, {
      headers: ownerHeaders(),
    });
    return response.data.owner;
  });
}

export interface MessagePage {
  items: ContactMessage[];
  page: number;
  pageSize: number;
  total: number;
  unread: number;
}

export function listMessages(page = 1, pageSize = 10): Promise<MessagePage> {
  return withOwnerSession(async () => {
    const response = await backendServiceApi.get<MessagePage>("/owner/messages", {
      headers: ownerHeaders(),
      params: { page, pageSize },
    });
    return response.data;
  });
}

export function updateMessageReadStatus(id: string, isRead: boolean): Promise<void> {
  return withOwnerSession(async () => {
    await backendServiceApi.patch(`/owner/messages/${id}/read`, { isRead }, {
      headers: ownerHeaders(),
    });
  });
}

export function replyToMessage(id: string, message: string): Promise<void> {
  return withOwnerSession(async () => {
    await backendServiceApi.post(`/owner/messages/${id}/reply`, { message }, {
      headers: ownerHeaders(),
    });
  });
}

export function listOwnerBlogs(): Promise<BlogPost[]> {
  return withOwnerSession(async () => {
    const response = await backendServiceApi.get<{ items: BlogPost[] }>("/owner/blogs", {
      headers: ownerHeaders(),
    });
    return response.data.items;
  });
}

export function saveOwnerBlog(
  payload: BlogPostPayload & { status: BlogStatus },
  id?: string,
): Promise<BlogPost> {
  return withOwnerSession(async () => {
    const response = id
      ? await backendServiceApi.put<{ post: BlogPost }>(`/owner/blogs/${id}`, payload, {
          headers: ownerHeaders(),
        })
      : await backendServiceApi.post<{ post: BlogPost }>("/owner/blogs", payload, {
          headers: ownerHeaders(),
        });
    return response.data.post;
  });
}

export function setBlogPublished(id: string, published: boolean): Promise<BlogPost> {
  return withOwnerSession(async () => {
    const response = await backendServiceApi.patch<{ post: BlogPost }>(
      `/owner/blogs/${id}/publish`,
      { published },
      { headers: ownerHeaders() },
    );
    return response.data.post;
  });
}

// ── Licensing: plans, tenant licenses, plan requests ──

export function listPlans(): Promise<OwnerPlan[]> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.get<{ items: OwnerPlan[] }>("/owner/plans", { headers: ownerHeaders() });
    return response.data.items;
  });
}

export function savePlan(input: Partial<PlanInput> & { archived?: boolean }, id?: string): Promise<OwnerPlan> {
  return withOwnerSession(async () => {
    const response = id
      ? await authServiceApi.patch<{ plan: OwnerPlan }>(`/owner/plans/${id}`, input, { headers: ownerHeaders() })
      : await authServiceApi.post<{ plan: OwnerPlan }>("/owner/plans", input, { headers: ownerHeaders() });
    return response.data.plan;
  });
}

export function deletePlan(id: string): Promise<void> {
  return withOwnerSession(async () => {
    await authServiceApi.delete(`/owner/plans/${id}`, { headers: ownerHeaders() });
  });
}

export function listLicenses(): Promise<OwnerLicense[]> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.get<{ items: OwnerLicense[] }>("/owner/licenses", { headers: ownerHeaders() });
    return response.data.items;
  });
}

export function assignLicense(input: LicenseInput & { tenantId: string; planId: string }): Promise<OwnerLicense> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.post<{ license: OwnerLicense }>("/owner/licenses", input, {
      headers: ownerHeaders(),
    });
    return response.data.license;
  });
}

export function updateLicense(id: string, input: LicenseInput): Promise<OwnerLicense> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.patch<{ license: OwnerLicense }>(`/owner/licenses/${id}`, input, {
      headers: ownerHeaders(),
    });
    return response.data.license;
  });
}

export function listLicenseRequests(): Promise<LicenseRequest[]> {
  return withOwnerSession(async () => {
    const response = await authServiceApi.get<{ items: LicenseRequest[] }>("/owner/license-requests", {
      headers: ownerHeaders(),
    });
    return response.data.items;
  });
}

export function approveLicenseRequest(id: string, input: LicenseInput & { note?: string }): Promise<void> {
  return withOwnerSession(async () => {
    await authServiceApi.post(`/owner/license-requests/${id}/approve`, input, { headers: ownerHeaders() });
  });
}

export function declineLicenseRequest(id: string, note: string): Promise<void> {
  return withOwnerSession(async () => {
    await authServiceApi.post(`/owner/license-requests/${id}/decline`, { note }, { headers: ownerHeaders() });
  });
}
