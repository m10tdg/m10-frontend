import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Edit2,
  Loader2,
  Mail,
  Power,
  PowerOff,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";

import { AdminSidebar } from "@/shared/ui/admin/components/AdminSidebar";
import { TopBar } from "@/shared/ui/admin/components/TopBar";
import { StatCard } from "@/shared/ui/admin/components/StatCard";
import { RoleBadge } from "@/pages/adminUserManagement/components/RoleBadge";
import { useLangStore } from "@/shared/stores/langStore";
import { useUserStore } from "@/shared/stores/user-store";
import { primary, danger, warning, success, bg } from "@/shared/styles/colors";
import { getApiErrorCode, getApiErrorMessage, getApiErrorStatus } from "@/shared/lib/apiError";
import { fill } from "@/features/browseEmAll/format";
import {
  deleteManagedUser,
  inviteUser,
  listManagedUsers,
  resendUserInvite,
  updateManagedUser,
  type ManagedUser,
  type ManagedUserRole,
  type ManagedUserStatus,
} from "@/features/auth/api";
import {
  userManagementTranslations,
  type UserManagementCopy,
  type UserStatusKey,
} from "@/shared/config/translations/userManagement";

const ROLES: ManagedUserRole[] = ["admin", "test_engineer", "developer", "standard_user"];
const STATUS_KEYS: UserStatusKey[] = ["active", "pending", "inactive"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVATAR_COLORS = [primary, "#7048E8", "#0CA678", "#E64980", "#F76707", "#1C7ED6"];
const UTF8_BOM = String.fromCharCode(0xfeff);
const CARD = "rounded-2xl border border-gray-100 bg-white";
const SELECT =
  "px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:border-blue-500 transition-colors cursor-pointer";
const INPUT =
  "w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-blue-500 transition-colors disabled:bg-gray-50 disabled:text-gray-500";

type Action = "invite" | "update" | "remove" | "resend";
type Modal =
  | { kind: "invite" }
  | { kind: "edit"; user: ManagedUser }
  | { kind: "remove"; user: ManagedUser }
  | null;

const statusKey = (u: ManagedUser): UserStatusKey => (u.status === "inactive" ? "inactive" : u.pending ? "pending" : "active");

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("") || "?";

function avatarColor(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function errorText(t: UserManagementCopy, lang: string, action: Action, error: unknown) {
  const status = getApiErrorStatus(error);
  if (status === 502) return t.errors.emailFailed;
  if (status === 409 && getApiErrorCode(error) === "SEAT_LIMIT") return t.errors.seatLimit;
  if (status === 409) return action === "invite" ? t.errors.duplicate : t.errors.lastAdmin;
  // Other messages come from the server in English.
  return lang === "en" ? getApiErrorMessage(error, t.errors.generic) : t.errors.generic;
}

function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function UserManagement() {
  const { lang } = useLangStore();
  const { currentUser } = useUserStore();
  const t = userManagementTranslations[lang];
  const locale = lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US";
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }), [locale]);
  const dateTimeFormat = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }),
    [locale],
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [users, setUsers] = useState<ManagedUser[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<"forbidden" | "failed" | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<ManagedUserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<UserStatusKey | "">("");
  const [modal, setModal] = useState<Modal>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await listManagedUsers());
      setLoadError(null);
    } catch (error) {
      setLoadError(getApiErrorStatus(error) === 403 ? "forbidden" : "failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const replaceUser = (user: ManagedUser) => setUsers((list) => list?.map((u) => (u.id === user.id ? user : u)) ?? list);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (users ?? []).filter(
      (u) =>
        (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
        (!roleFilter || u.role === roleFilter) &&
        (!statusFilter || statusKey(u) === statusFilter),
    );
  }, [users, search, roleFilter, statusFilter]);

  const counts = useMemo(() => {
    const list = users ?? [];
    return {
      total: list.length,
      active: list.filter((u) => statusKey(u) === "active").length,
      pending: list.filter((u) => statusKey(u) === "pending").length,
      inactive: list.filter((u) => u.status === "inactive").length,
      admins: list.filter((u) => u.role === "admin" && u.status === "active").length,
    };
  }, [users]);

  const toggleStatus = async (user: ManagedUser) => {
    const status: ManagedUserStatus = user.status === "active" ? "inactive" : "active";
    setBusyId(user.id);
    try {
      replaceUser(await updateManagedUser(user.id, { status }));
      setNotice({
        tone: "success",
        text: fill(status === "active" ? t.notices.activated : t.notices.deactivated, { name: user.name }),
      });
    } catch (error) {
      setNotice({ tone: "error", text: errorText(t, lang, "update", error) });
    } finally {
      setBusyId(null);
    }
  };

  const resend = async (user: ManagedUser) => {
    setBusyId(user.id);
    try {
      await resendUserInvite(user.id);
      setNotice({
        tone: "success",
        text: fill(user.pending ? t.notices.inviteSent : t.notices.resetSent, { email: user.email }),
      });
    } catch (error) {
      setNotice({ tone: "error", text: errorText(t, lang, "resend", error) });
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const header = ["name", "email", "role", "status", "added", "lastSignIn"];
    const rows = filtered.map((u) =>
      [u.name, u.email, u.role, statusKey(u), u.createdAt, u.lastLoginAt ?? ""].map(csvCell).join(","),
    );
    const blob = new Blob([UTF8_BOM + [header.map(csvCell).join(","), ...rows].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const statCards = [
    {
      label: t.stats.total,
      value: counts.total,
      deltaLabel: fill(t.stats.pendingInvites, { n: counts.pending }),
      icon: Users,
      color: primary,
      bg: "#EEF2FF",
    },
    {
      label: t.stats.active,
      value: counts.active,
      deltaLabel: fill(t.stats.activeRate, {
        n: counts.total ? Math.round((counts.active / counts.total) * 100) : 0,
      }),
      icon: CheckCircle2,
      color: success,
      bg: "#EBFBEE",
    },
    { label: t.stats.inactive, value: counts.inactive, deltaLabel: t.stats.inactiveHint, icon: XCircle, color: danger, bg: "#FFF5F5" },
    { label: t.stats.admins, value: counts.admins, deltaLabel: t.stats.adminsHint, icon: Shield, color: warning, bg: "#FFF9DB" },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: bg, fontFamily: "Inter, sans-serif" }}>
      <AdminSidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar lang={lang} notifCount={0} onNotifClick={() => undefined} />

        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-gray-900 mb-0.5" style={{ fontSize: "1.375rem" }}>
              {t.title}
            </h1>
            <p className="text-sm text-gray-500">{t.subtitle}</p>
          </div>

          {loadError === "forbidden" ? (
            <div className={`${CARD} p-10 text-center`}>
              <Shield className="mx-auto mb-3 text-gray-300" style={{ width: 40, height: 40 }} />
              <p className="text-sm text-gray-600">{t.adminOnly}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((card) => (
                  <StatCard key={card.label} {...card} />
                ))}
              </div>

              {notice && (
                <div
                  role="status"
                  className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    notice.tone === "success" ? "border-green-100 bg-green-50 text-green-700" : "border-red-100 bg-red-50 text-red-600"
                  }`}
                >
                  <span>{notice.text}</span>
                  <button onClick={() => setNotice(null)} aria-label="Dismiss" className="cursor-pointer opacity-70 hover:opacity-100">
                    <X style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              )}

              <div className={`${CARD} overflow-hidden`}>
                {/* Toolbar */}
                <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ width: 16, height: 16 }} />
                    <input
                      type="search"
                      placeholder={t.filters.search}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label={t.filters.allRoles}
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value as ManagedUserRole | "")}
                      className={SELECT}
                    >
                      <option value="">{t.filters.allRoles}</option>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {t.roles[r].label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t.filters.allStatuses}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as UserStatusKey | "")}
                      className={SELECT}
                    >
                      <option value="">{t.filters.allStatuses}</option>
                      {STATUS_KEYS.map((s) => (
                        <option key={s} value={s}>
                          {t.statuses[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={load}
                      disabled={loading}
                      title={t.actions.refresh}
                      aria-label={t.actions.refresh}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={loading ? "animate-spin" : ""} style={{ width: 16, height: 16 }} />
                    </button>
                    <button
                      onClick={exportCsv}
                      disabled={filtered.length === 0}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Download style={{ width: 16, height: 16 }} />
                      {t.actions.export}
                    </button>
                    <button
                      onClick={() => setModal({ kind: "invite" })}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white hover:opacity-90 cursor-pointer"
                      style={{ backgroundColor: primary }}
                    >
                      <UserPlus style={{ width: 16, height: 16 }} />
                      {t.actions.invite}
                    </button>
                  </div>
                </div>

                {loadError === "failed" && (
                  <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
                    <p className="text-sm text-red-600">{t.loadError}</p>
                    <button onClick={load} className="text-sm text-red-700 underline cursor-pointer">
                      {t.actions.retry}
                    </button>
                  </div>
                )}

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ backgroundColor: bg }}>
                        {[t.table.user, t.table.role, t.table.status, t.table.joined, t.table.lastLogin, t.table.actions].map((h) => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-normal text-gray-400 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((user) => {
                        const isSelf = user.id === currentUser?.id;
                        const key = statusKey(user);
                        const busy = busyId === user.id;
                        return (
                          <tr key={user.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs shrink-0"
                                  style={{ backgroundColor: avatarColor(user.id) }}
                                >
                                  {initials(user.name)}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm text-gray-900 truncate">
                                    {user.name}
                                    {isSelf && (
                                      <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-500 align-middle">
                                        {t.table.you}
                                      </span>
                                    )}
                                  </p>
                                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <RoleBadge role={user.role} label={t.roles[user.role]?.label ?? user.role} />
                            </td>
                            <td className="px-4 py-3">
                              <StatusPill status={key} label={t.statuses[key]} />
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                              {dateFormat.format(new Date(user.createdAt))}
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                              {user.lastLoginAt ? dateTimeFormat.format(new Date(user.lastLoginAt)) : t.table.never}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                {busy ? (
                                  <Loader2 className="animate-spin text-gray-400 mx-2" style={{ width: 14, height: 14 }} />
                                ) : (
                                  <>
                                    <IconButton label={t.actions.edit} onClick={() => setModal({ kind: "edit", user })}>
                                      <Edit2 style={{ width: 14, height: 14 }} />
                                    </IconButton>
                                    {user.status === "active" && (
                                      <IconButton
                                        label={user.pending ? t.actions.resendInvite : t.actions.sendReset}
                                        onClick={() => resend(user)}
                                      >
                                        <Mail style={{ width: 14, height: 14 }} />
                                      </IconButton>
                                    )}
                                    {!isSelf && (
                                      <IconButton
                                        label={user.status === "active" ? t.actions.deactivate : t.actions.activate}
                                        onClick={() => toggleStatus(user)}
                                      >
                                        {user.status === "active" ? (
                                          <PowerOff style={{ width: 14, height: 14 }} />
                                        ) : (
                                          <Power style={{ width: 14, height: 14 }} />
                                        )}
                                      </IconButton>
                                    )}
                                    {!isSelf && (
                                      <IconButton label={t.actions.remove} danger onClick={() => setModal({ kind: "remove", user })}>
                                        <Trash2 style={{ width: 14, height: 14 }} />
                                      </IconButton>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {users && filtered.length === 0 && (
                    <div className="text-center py-12">
                      <Users style={{ width: 48, height: 48, color: "#D1D5DB", margin: "0 auto 12px" }} />
                      <p className="text-sm text-gray-400">{t.empty}</p>
                    </div>
                  )}
                  {!users && loading && (
                    <div className="flex justify-center py-12">
                      <Loader2 className="animate-spin text-gray-300" style={{ width: 28, height: 28 }} />
                    </div>
                  )}
                </div>

                {users && users.length > 0 && (
                  <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-500">
                    {fill(t.table.count, { n: filtered.length })}
                  </div>
                )}
              </div>
            </>
          )}
        </main>

        <footer className="px-6 py-3 border-t border-gray-200 bg-white">
          <p className="text-xs text-gray-400">© 2026 M10 Platform · Technology Development Group</p>
        </footer>
      </div>

      {modal?.kind === "invite" && (
        <UserFormModal
          t={t}
          lang={lang}
          onClose={() => setModal(null)}
          onSaved={(user) => {
            setUsers((list) => [...(list ?? []), user]);
            setNotice({ tone: "success", text: fill(t.notices.invited, { email: user.email }) });
            setModal(null);
          }}
        />
      )}
      {modal?.kind === "edit" && (
        <UserFormModal
          t={t}
          lang={lang}
          user={modal.user}
          isSelf={modal.user.id === currentUser?.id}
          onClose={() => setModal(null)}
          onSaved={(user) => {
            replaceUser(user);
            setNotice({ tone: "success", text: fill(t.notices.updated, { name: user.name }) });
            setModal(null);
          }}
        />
      )}
      {modal?.kind === "remove" && (
        <RemoveModal
          t={t}
          lang={lang}
          user={modal.user}
          onClose={() => setModal(null)}
          onRemoved={() => {
            setUsers((list) => list?.filter((u) => u.id !== modal.user.id) ?? list);
            setNotice({ tone: "success", text: fill(t.notices.removed, { name: modal.user.name }) });
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

function StatusPill({ status, label }: { status: UserStatusKey; label: string }) {
  const style = {
    active: { bg: "#EBFBEE", color: success, border: "#C3FAE8", Icon: CheckCircle2 },
    pending: { bg: "#FFF9DB", color: "#E67700", border: "#FFE8A3", Icon: Clock },
    inactive: { bg: "#FFF5F5", color: danger, border: "#FFE3E3", Icon: XCircle },
  }[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border whitespace-nowrap"
      style={{ backgroundColor: style.bg, color: style.color, borderColor: style.border }}
    >
      <style.Icon style={{ width: 12, height: 12 }} />
      {label}
    </span>
  );
}

function IconButton({
  label,
  onClick,
  danger: isDanger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors text-gray-400 cursor-pointer ${
        isDanger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-gray-100 hover:text-gray-600"
      }`}
    >
      {children}
    </button>
  );
}

function Dialog({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="rounded-2xl border border-gray-100 bg-white w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 cursor-pointer"
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">{footer}</div>
      </div>
    </div>
  );
}

function UserFormModal({
  t,
  lang,
  user,
  isSelf = false,
  onClose,
  onSaved,
}: {
  t: UserManagementCopy;
  lang: string;
  user?: ManagedUser;
  isSelf?: boolean;
  onClose: () => void;
  onSaved: (user: ManagedUser) => void;
}) {
  const editing = Boolean(user);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<ManagedUserRole>(user?.role ?? "test_engineer");
  const [status, setStatus] = useState<ManagedUserStatus>(user?.status ?? "active");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(t.form.nameRequired);
    if (!editing && !EMAIL_PATTERN.test(email.trim())) return setError(t.form.invalidEmail);
    setBusy(true);
    setError("");
    try {
      const saved = user
        ? await updateManagedUser(user.id, isSelf ? { name: name.trim() } : { name: name.trim(), role, status })
        : await inviteUser({ name: name.trim(), email: email.trim(), role });
      onSaved(saved);
    } catch (err) {
      setError(errorText(t, lang, editing ? "update" : "invite", err));
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={editing ? t.form.editTitle : t.form.inviteTitle}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            {t.form.cancel}
          </button>
          <button
            type="submit"
            form="user-form"
            disabled={busy}
            className="px-4 py-2 rounded-lg text-sm text-white flex items-center gap-2 hover:opacity-90 cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: primary }}
          >
            {busy ? (
              <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} />
            ) : editing ? (
              <CheckCircle2 style={{ width: 14, height: 14 }} />
            ) : (
              <Mail style={{ width: 14, height: 14 }} />
            )}
            {editing ? t.form.save : t.form.sendInvite}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="user-name" className="block text-xs text-gray-500 mb-1.5">
            {t.form.name}
          </label>
          <input
            id="user-name"
            autoFocus
            value={name}
            maxLength={120}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.form.namePlaceholder}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="user-email" className="block text-xs text-gray-500 mb-1.5">
            {t.form.email}
          </label>
          <input
            id="user-email"
            type="email"
            value={email}
            disabled={editing}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.form.emailPlaceholder}
            className={INPUT}
          />
          {editing && <p className="mt-1 text-xs text-gray-400">{t.form.emailLocked}</p>}
        </div>
        <div>
          <p className="block text-xs text-gray-500 mb-1.5">{t.form.role}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ROLES.map((r) => (
              <label
                key={r}
                className={`p-3 rounded-lg border-2 text-left transition-colors ${
                  role === r ? "border-blue-500 bg-blue-50" : "border-gray-200"
                } ${isSelf ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:border-gray-300"}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  disabled={isSelf}
                  onChange={() => setRole(r)}
                  className="sr-only"
                />
                <span className="block text-sm text-gray-900">{t.roles[r].label}</span>
                <span className="block text-xs text-gray-500 mt-0.5">{t.roles[r].description}</span>
              </label>
            ))}
          </div>
        </div>
        {editing && (
          <div>
            <label htmlFor="user-status" className="block text-xs text-gray-500 mb-1.5">
              {t.form.status}
            </label>
            <select
              id="user-status"
              value={status}
              disabled={isSelf}
              onChange={(e) => setStatus(e.target.value as ManagedUserStatus)}
              className={INPUT}
            >
              <option value="active">{t.statuses.active}</option>
              <option value="inactive">{t.statuses.inactive}</option>
            </select>
          </div>
        )}
        {isSelf && <p className="text-xs text-gray-500">{t.form.ownRole}</p>}
        {!editing && (
          <p className="flex gap-2 p-3 rounded-lg text-xs text-gray-600" style={{ backgroundColor: bg }}>
            <Mail className="shrink-0 mt-0.5" style={{ width: 14, height: 14 }} />
            {t.form.inviteHint}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

function RemoveModal({
  t,
  lang,
  user,
  onClose,
  onRemoved,
}: {
  t: UserManagementCopy;
  lang: string;
  user: ManagedUser;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteManagedUser(user.id);
      onRemoved();
    } catch (err) {
      setError(errorText(t, lang, "remove", err));
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={t.remove.title}
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            {t.form.cancel}
          </button>
          <button
            onClick={remove}
            disabled={busy}
            className="px-4 py-2 rounded-lg text-sm text-white flex items-center gap-2 hover:opacity-90 cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: danger }}
          >
            {busy ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} /> : <Trash2 style={{ width: 14, height: 14 }} />}
            {t.remove.button}
          </button>
        </>
      }
    >
      <div className="flex gap-3 p-4 rounded-xl" style={{ backgroundColor: "#FFF5F5" }}>
        <AlertTriangle className="shrink-0" style={{ width: 22, height: 22, color: danger }} />
        <div>
          <p className="text-sm text-gray-900 mb-1">{fill(t.remove.confirm, { name: user.name })}</p>
          <p className="text-xs text-gray-500">{user.email}</p>
          <p className="text-xs text-gray-500 mt-2">{t.remove.warning}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
    </Dialog>
  );
}
