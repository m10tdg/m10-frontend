import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";

import { cssVars } from "@/shared/lib/motion";
import { MaskLines } from "@/shared/ui/Kinetic";

/** Header for content pages: mono eyebrow, masked display title, lead, optional actions. */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  icon,
  actions,
  align = "left",
  narrow = false,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  align?: "left" | "center";
  narrow?: boolean;
  children?: ReactNode;
}) {
  const centered = align === "center";
  return (
    <section className="relative overflow-hidden border-b border-line px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
      <div aria-hidden className="grid-backdrop pointer-events-none absolute inset-0" />
      <div
        className={clsx(
          "relative mx-auto",
          narrow ? "max-w-6xl" : "max-w-7xl",
          centered && "text-center",
        )}
        data-reveal="mask"
      >
        {icon && (
          <span
            className={clsx(
              "mb-7 flex h-12 w-12 items-center justify-center rounded-xl border border-line-strong bg-surface-1 text-ink-1",
              centered && "mx-auto",
            )}
          >
            {icon}
          </span>
        )}
        <p className={clsx("kicker mb-6", centered && "justify-center after:hidden")}>
          <b>—</b>
          {eyebrow}
        </p>
        <h1
          className={clsx(
            "text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[1.04] tracking-[-0.03em] text-ink-1",
            centered ? "mx-auto max-w-4xl" : "max-w-4xl",
          )}
        >
          <MaskLines lines={[title]} />
        </h1>
        {subtitle && (
          <p
            className={clsx(
              "mt-6 max-w-2xl text-[17px] leading-[1.7] text-ink-3 sm:text-lg",
              centered && "mx-auto",
            )}
            data-reveal
            style={cssVars({ "--d": 3 })}
          >
            {subtitle}
          </p>
        )}
        {actions && (
          <div
            className={clsx("mt-9 flex flex-wrap gap-3", centered && "justify-center")}
            data-reveal
            style={cssVars({ "--d": 5 })}
          >
            {actions}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Inverse call-to-action block: dark in light mode, light in dark mode. */
export function Callout({
  title,
  description,
  to,
  action,
  secondary,
  className,
}: {
  title: string;
  description?: string;
  to: string;
  action: string;
  secondary?: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-reveal
      className={clsx(
        "spot relative flex flex-col justify-between gap-8 overflow-hidden rounded-[1.5rem] p-8 sm:flex-row sm:items-center sm:p-12",
        className,
      )}
      style={cssVars({
        backgroundColor: "var(--surface-inverse)",
        color: "var(--bg)",
        "--spot-color": "color-mix(in oklab, var(--accent) 22%, transparent)",
      })}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in oklab, var(--bg) 9%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--bg) 9%, transparent) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "linear-gradient(110deg, transparent 40%, #000 100%)",
          WebkitMaskImage: "linear-gradient(110deg, transparent 40%, #000 100%)",
        }}
      />
      <div className="relative">
        <h2 className="text-[clamp(1.5rem,2.6vw,2.1rem)] tracking-[-0.025em]">{title}</h2>
        {description && <p className="mt-3 max-w-2xl text-[16px] leading-[1.7] opacity-70">{description}</p>}
      </div>
      <div className="relative flex shrink-0 flex-wrap gap-3">
        <Link to={to} className="btn btn-primary h-12 px-6 text-base">
          {action}
          <ArrowRight className="btn-arrow h-4 w-4" />
        </Link>
        {secondary}
      </div>
    </section>
  );
}

/** Secondary button styled for use inside a Callout. */
export function CalloutLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="btn h-12 border px-6 text-base transition-colors hover:bg-[color-mix(in_oklab,var(--bg)_8%,transparent)]"
      style={{ borderColor: "color-mix(in oklab, var(--bg) 28%, transparent)" }}
    >
      {children}
    </Link>
  );
}
