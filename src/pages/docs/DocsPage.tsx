import { Fragment, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Info,
  LifeBuoy,
  MousePointerClick,
  Rocket,
  Search,
  Settings2,
  Sparkles,
  TriangleAlert,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";

import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";
import { docsTranslations, type DocBlock, type DocGroup, type DocSection } from "@/shared/config/translations/docs";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars } from "@/shared/lib/motion";
import { Callout, PageHero } from "@/shared/ui/MarketingBlocks";

const GROUP_ICONS: LucideIcon[] = [Rocket, MousePointerClick, Workflow, Sparkles, Settings2, LifeBuoy];

/** Renders **label** and `code` inside a docs string. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-ink-1">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.86em] text-ink-1"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

function Block({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className="text-[15.5px] leading-[1.75] text-ink-2">
          <Inline text={block.text} />
        </p>
      );
    case "steps":
      return (
        <ol className="relative space-y-4">
          {block.items.map((item, i) => (
            <li key={i} className="relative flex gap-4">
              {i < block.items.length - 1 && (
                <span aria-hidden className="absolute bottom-[-1rem] left-[13px] top-8 w-px bg-line" />
              )}
              <span className="num relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-1 text-[12px] text-ink-2">
                {i + 1}
              </span>
              <span className="pt-[3px] text-[15.5px] leading-[1.7] text-ink-2">
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "list":
      return (
        <ul className="space-y-3">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-[15.5px] leading-[1.7] text-ink-2">
              <span className="mt-[0.72em] h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "note": {
      const warn = block.tone === "warn";
      const Icon = warn ? TriangleAlert : Info;
      const tone = warn ? "var(--signal-warn)" : "var(--accent)";
      return (
        <div
          className="flex gap-3.5 rounded-xl border px-5 py-4"
          style={{
            borderColor: `color-mix(in oklab, ${tone} 32%, var(--line))`,
            backgroundColor: `color-mix(in oklab, ${tone} 7%, var(--surface-1))`,
          }}
        >
          <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0" style={{ color: tone }} strokeWidth={2} />
          <p className="text-[15px] leading-[1.7] text-ink-2">
            <Inline text={block.text} />
          </p>
        </div>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[30rem] border-collapse text-left">
            <thead>
              <tr className="bg-surface-2">
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="border-b border-line px-4 py-3 font-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-ink-3"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-b border-line last:border-b-0">
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={clsx(
                        "px-4 py-3.5 align-top text-[14.5px] leading-[1.65]",
                        c === 0 ? "w-[34%] text-ink-1" : "text-ink-2",
                      )}
                    >
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** Plain text of a section, for search. */
function sectionText(section: DocSection): string {
  const parts = [section.title, section.summary];
  for (const block of section.blocks) {
    if (block.type === "p" || block.type === "note") parts.push(block.text);
    else if (block.type === "table") parts.push(...block.head, ...block.rows.flat());
    else parts.push(...block.items);
  }
  return parts.join(" ").replace(/\*\*|`/g, "").toLocaleLowerCase();
}

/** Tracks which section is currently being read. */
function useScrollSpy(ids: string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const elements = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // The current section is the last one whose top has passed the reading line.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = elements[0];
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line) current = el;
        else break;
      }
      setActive(current.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  return active;
}

function SectionNav({
  groups,
  active,
  onNavigate,
}: {
  groups: { group: DocGroup; index: number }[];
  active?: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-7">
      {groups.map(({ group, index }) => {
        const Icon = GROUP_ICONS[index] ?? Rocket;
        return (
          <div key={group.title}>
            <p className="mb-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-ink-1">
              <Icon className="h-3.5 w-3.5 text-ink-4" strokeWidth={2} />
              {group.title}
            </p>
            <ul className="border-l border-line">
              {group.sections.map((section) => {
                const current = section.id === active;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={onNavigate}
                      aria-current={current ? "location" : undefined}
                      className={clsx(
                        "-ml-px block border-l py-1.5 pl-4 text-[13.5px] leading-snug transition-colors",
                        current
                          ? "border-accent font-medium text-ink-1"
                          : "border-transparent text-ink-3 hover:border-line-strong hover:text-ink-1",
                      )}
                    >
                      {section.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative block">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-line bg-surface-1 pl-9 pr-9 text-[14px] text-ink-1 outline-none transition-colors placeholder:text-ink-4 focus:border-accent [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear"
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-ink-4 hover:text-ink-1"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}

export function DocsPage() {
  const { lang } = useLangStore();
  const tx = docsTranslations[lang];
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const groups = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return tx.groups
      .map((group, index) => ({
        index,
        group: needle
          ? { ...group, sections: group.sections.filter((s) => sectionText(s).includes(needle)) }
          : group,
      }))
      .filter(({ group }) => group.sections.length > 0);
  }, [tx, query]);

  const ids = groups.flatMap(({ group }) => group.sections.map((s) => s.id));
  const active = useScrollSpy(ids);
  const activeGroup = groups.find(({ group }) => group.sections.some((s) => s.id === active)) ?? groups[0];

  // Jump to a deep link once the content exists.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <PageHero eyebrow={tx.eyebrow} title={tx.title} subtitle={tx.subtitle} />

        <div className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[230px_minmax(0,1fr)_190px]">
            {/* Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto pb-6 pr-1">
                <SearchField value={query} onChange={setQuery} placeholder={tx.search} />
                <nav aria-label={tx.contents}>
                  <SectionNav groups={groups} active={active} />
                </nav>
              </div>
            </aside>

            {/* Mobile contents */}
            <div className="space-y-3 lg:hidden">
              <SearchField value={query} onChange={setQuery} placeholder={tx.search} />
              <div className="panel overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-expanded={menuOpen}
                  className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium text-ink-1"
                >
                  {tx.contents}
                  <ChevronDown className={clsx("h-4 w-4 text-ink-3 transition-transform", menuOpen && "rotate-180")} />
                </button>
                {menuOpen && (
                  <nav aria-label={tx.contents} className="border-t border-line px-4 py-5">
                    <SectionNav groups={groups} active={active} onNavigate={() => setMenuOpen(false)} />
                  </nav>
                )}
              </div>
            </div>

            {/* Article */}
            <article className="min-w-0 max-w-3xl">
              {groups.length === 0 && (
                <div className="panel p-8 text-center text-[15px] text-ink-3">{tx.noResults}</div>
              )}
              {groups.map(({ group, index }) => {
                const Icon = GROUP_ICONS[index] ?? Rocket;
                return (
                  <div key={group.title} className="mb-16 last:mb-0">
                    <div className="mb-2 flex items-center gap-3" data-reveal>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-surface-1 text-ink-2">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <p className="kicker">
                        <b>{String(index + 1).padStart(2, "0")}</b>
                        {group.title}
                      </p>
                    </div>
                    <div className="divide-y divide-line">
                      {group.sections.map((section, s) => (
                        <section
                          key={section.id}
                          id={section.id}
                          data-reveal
                          style={cssVars({ "--d": Math.min(s, 2) })}
                          className="scroll-mt-24 py-10"
                        >
                          <a href={`#${section.id}`} className="group block w-fit">
                            <h2 className="text-[1.6rem] leading-tight tracking-[-0.02em] text-ink-1">
                              <span className="num mr-3 align-middle text-[13px] tracking-normal text-ink-4">
                                {index + 1}.{tx.groups[index].sections.findIndex((x) => x.id === section.id) + 1}
                              </span>
                              {section.title}
                              <span aria-hidden className="ml-2 text-ink-4 opacity-0 transition-opacity group-hover:opacity-100">
                                #
                              </span>
                            </h2>
                          </a>
                          <p className="mt-2.5 text-[16px] leading-[1.65] text-ink-3">{section.summary}</p>
                          <div className="mt-6 space-y-5">
                            {section.blocks.map((block, b) => (
                              <Block key={b} block={block} />
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                );
              })}
            </article>

            {/* On this page */}
            <aside className="hidden xl:block">
              {activeGroup && (
                <nav className="sticky top-24" aria-label={tx.onThisPage}>
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-4">{tx.onThisPage}</p>
                  <p className="mb-2 text-[13px] font-semibold text-ink-1">{activeGroup.group.title}</p>
                  <ul className="space-y-1">
                    {activeGroup.group.sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className={clsx(
                            "block py-1 text-[13px] leading-snug transition-colors",
                            section.id === active ? "text-accent-ink" : "text-ink-3 hover:text-ink-1",
                          )}
                        >
                          {section.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </div>

          <div className="mx-auto mt-20 max-w-7xl">
            <Callout title={tx.helpTitle} description={tx.helpBody} to="/contact" action={tx.contact} />
          </div>
        </div>
      </main>
      <FooterWidget />
    </div>
  );
}
