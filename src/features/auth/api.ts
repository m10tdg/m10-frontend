// src/features/auth/api.ts
import { authServiceApi } from "@/shared/lib/api";
import type { AccountKind, PasswordSetupInfo, UserLoginResponse } from "@/entities/auth";
import { useUserStore } from "@/shared/stores/user-store";

export async function signIn(email: string, password: string): Promise<UserLoginResponse> {
  const response = await authServiceApi.post<UserLoginResponse>("/auth/login", {
    email,
    password,
  });
  return response.data;
}

// Invitation links: look up whose link it is, then replace the generated password.
export async function getPasswordSetup(token: string): Promise<PasswordSetupInfo> {
  const response = await authServiceApi.get<PasswordSetupInfo>("/auth/password-setup", {
    params: { token },
  });
  return response.data;
}

export async function completePasswordSetup(
  token: string,
  password: string,
): Promise<{ kind: AccountKind; email: string }> {
  const response = await authServiceApi.post<{ kind: AccountKind; email: string }>(
    "/auth/password-setup",
    { token, password },
  );
  return response.data;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  created_at: string;
}

// Names and roles of everyone in the signed-in user's workspace.
export async function listTeamMembers(token: string): Promise<TeamMember[]> {
  const response = await authServiceApi.get<{ items: TeamMember[] }>("/auth/users", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.items;
}

// ── User management (workspace admins) ──

export type ManagedUserRole = "admin" | "test_engineer" | "developer" | "standard_user";
export type ManagedUserStatus = "active" | "inactive";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: ManagedUserRole;
  status: ManagedUserStatus;
  /** Invited, but has not set a password yet. */
  pending: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  passwordSetAt: string | null;
  invitedBy: string | null;
}

const adminHeaders = () => ({ Authorization: `Bearer ${useUserStore.getState().token ?? ""}` });

export async function listManagedUsers(): Promise<ManagedUser[]> {
  const response = await authServiceApi.get<{ items: ManagedUser[] }>("/auth/admin/users", { headers: adminHeaders() });
  return response.data.items;
}

/** Creates the account and emails the person a link to set their password. */
export async function inviteUser(body: { name: string; email: string; role: ManagedUserRole }): Promise<ManagedUser> {
  const response = await authServiceApi.post<{ user: ManagedUser }>("/auth/admin/users", body, { headers: adminHeaders() });
  return response.data.user;
}

export async function updateManagedUser(
  id: string,
  changes: Partial<{ name: string; role: ManagedUserRole; status: ManagedUserStatus }>,
): Promise<ManagedUser> {
  const response = await authServiceApi.patch<{ user: ManagedUser }>(`/auth/admin/users/${id}`, changes, {
    headers: adminHeaders(),
  });
  return response.data.user;
}

export async function deleteManagedUser(id: string): Promise<void> {
  await authServiceApi.delete(`/auth/admin/users/${id}`, { headers: adminHeaders() });
}

/** Emails a new set-password link (pending invitation or password reset). */
export async function resendUserInvite(id: string): Promise<void> {
  await authServiceApi.post(`/auth/admin/users/${id}/invite`, {}, { headers: adminHeaders() });
}
