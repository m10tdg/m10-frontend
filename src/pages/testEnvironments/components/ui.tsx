// pages/testEnvironments/components/ui.tsx
// Small building blocks shared by the Test Environments pages.
import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Check, Copy, Loader2 } from "lucide-react";
import { AdminSidebar } from "@/shared/ui/admin/components/AdminSidebar";
import { TopBar } from "@/shared/ui/admin/components/TopBar";
import { useLangStore } from "@/shared/stores/langStore";
import { testEnvTranslations } from "@/shared/config/translations/testEnvironments";
import { bg, primary } from "@/shared/styles/colors";
import { font, useT } from "../lib";

/** Admin layout (sidebar + top bar) used by every Test Environments page. */
export function PageShell({ children, title, subtitle, back = true, actions }: {
  children: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  back?: boolean | string;
  actions?: ReactNode;
}) {
  const { lang } = useLangStore();
  const t = testEnvTranslations[lang];
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: bg, ...font }}>
      <AdminSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar lang={lang} notifCount={0} onNotifClick={() => undefined} />
        <main className="flex-1 p-6 overflow-auto">
          {back && (
            <button
              onClick={() => navigate(typeof back === "string" ? back : "/admin/test-environments")}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 mb-3 cursor-pointer"
            >
              <ArrowLeft style={{ width: 13, height: 13 }} />
              {t.back}
            </button>
          )}
          <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div className="min-w-0">
              <h1 className="text-gray-900 mb-0.5 break-all" style={{ fontSize: "1.375rem" }}>{title}</h1>
              {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export function Panel({ title, right, children, className = "", bodyClassName = "p-5" }: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`rounded-2xl border border-gray-100 overflow-hidden bg-white ${className}`}>
      {(title || right) && (
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-gray-100">
          <h2 className="text-sm text-gray-700">{title}</h2>
          {right}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: React.ElementType;
  busy?: boolean;
  small?: boolean;
};

export function Button({ variant = "primary", icon: Icon, busy, small, children, className = "", disabled, ...rest }: BtnProps) {
  const styles: Record<string, string> = {
    primary: "text-white hover:opacity-90",
    secondary: "border border-gray-200 text-gray-700 bg-white hover:bg-gray-50",
    danger: "border border-red-200 text-red-600 bg-white hover:bg-red-50",
    ghost: "text-gray-500 hover:bg-gray-100",
  };
  const size = small ? "px-2.5 py-1.5 text-xs" : "px-4 py-2 text-sm";
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 ${size} ${styles[variant]} ${className}`}
      style={variant === "primary" ? { backgroundColor: primary, ...font } : font}
    >
      {busy ? <Loader2 className="animate-spin" style={{ width: 14, height: 14 }} /> : Icon ? <Icon style={{ width: 14, height: 14 }} /> : null}
      {children}
    </button>
  );
}

export function ErrorBanner({ message, onClose }: { message: string | null | undefined; onClose?: () => void }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 mb-4">
      <AlertTriangle className="shrink-0 mt-0.5" style={{ width: 15, height: 15 }} />
      <span className="flex-1 break-words">{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-red-400 hover:text-red-600 cursor-pointer text-xs">✕</button>
      )}
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" }) {
  const tones = {
    info: "border-blue-100 bg-blue-50 text-blue-800",
    success: "border-green-100 bg-green-50 text-green-800",
    warning: "border-yellow-200 bg-yellow-50 text-yellow-800",
  };
  return <div className={`rounded-xl border px-4 py-3 text-sm mb-4 ${tones[tone]}`}>{children}</div>;
}

export function Loading() {
  const t = useT();
  return (
    <div className="flex items-center gap-2 text-sm text-gray-400 py-10 justify-center">
      <Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> {t.loading}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-8 text-sm text-gray-400 text-center">{children}</p>;
}

export function Field({ label, children, className = "" }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs text-gray-500 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="secondary"
      small
      icon={done ? Check : Copy}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? t.actions.copied : label ?? t.actions.copy}
    </Button>
  );
}

/** Multi-select chips (resolutions, browsers without icons, etc.). */
export function ChipSelect<T extends string>({ options, selected, onChange, multi = true }: {
  options: { value: T; label: string; disabled?: boolean; title?: string }[];
  selected: T[];
  onChange: (next: T[]) => void;
  multi?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            title={o.title}
            disabled={o.disabled}
            onClick={() => onChange(multi ? (on ? selected.filter((v) => v !== o.value) : [...selected, o.value]) : [o.value])}
            className={`px-3 py-1.5 rounded-lg border text-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              on ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

