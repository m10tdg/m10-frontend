import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";

import { submitContactMessage } from "@/features/contact/api";
import { contactTranslations } from "@/shared/config/translations/contact";
import { useLangStore } from "@/shared/stores/langStore";
import { cssVars } from "@/shared/lib/motion";
import { MaskLines } from "@/shared/ui/Kinetic";
import { FooterWidget } from "@/pages/home/components/footer";
import { NavbarWidget } from "@/pages/home/components/navbar";

const INITIAL_FORM = { name: "", email: "", subject: "", message: "" };

export function ContactPage() {
  const { lang } = useLangStore();
  const tx = contactTranslations[lang];
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<"success" | "error" | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      await submitContactMessage(form);
      setForm(INITIAL_FORM);
      setResult("success");
    } catch {
      setResult("error");
    } finally {
      setSubmitting(false);
    }
  }

  const fields = [
    { key: "name", label: tx.name, placeholder: tx.namePlaceholder, type: "text", maxLength: 120 },
    { key: "email", label: tx.email, placeholder: tx.emailPlaceholder, type: "email", maxLength: 254 },
    { key: "subject", label: tx.subject, placeholder: tx.subjectPlaceholder, type: "text", maxLength: 200 },
  ] as const;

  const fieldClass =
    "w-full rounded-xl border border-line-strong bg-surface-1 px-4 text-[15px] text-ink-1 outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-4 hover:border-ink-4 focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]";

  return (
    <div className="min-h-screen bg-bg font-sans">
      <NavbarWidget />
      <main>
        <section className="relative overflow-hidden px-4 pb-20 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8">
          <div aria-hidden className="grid-backdrop pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-7xl">
            <Link
              to="/"
              className="group mb-10 inline-flex items-center gap-2 text-sm text-ink-3 transition-colors hover:text-ink-1"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              {tx.backHome}
            </Link>
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
              <div data-reveal="mask">
                <p className="kicker mb-6">
                  <b>—</b>
                  {tx.eyebrow}
                </p>
                <h1 className="max-w-xl text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] tracking-[-0.03em] text-ink-1">
                  <MaskLines lines={[tx.title]} />
                </h1>
                <p
                  className="mt-6 max-w-lg text-[17px] leading-[1.7] text-ink-3 sm:text-lg"
                  data-reveal
                  style={cssVars({ "--d": 3 })}
                >
                  {tx.subtitle}
                </p>

                <div className="mt-12 border-t border-line">
                  {[
                    { icon: Mail, title: tx.contactTitle, body: tx.contactDescription },
                    { icon: MessageSquareText, title: tx.responseTitle, body: tx.responseDescription },
                  ].map(({ icon: Icon, title, body }, i) => (
                    <div
                      key={title}
                      data-reveal
                      style={cssVars({ "--d": 4 + i })}
                      className="flex items-start gap-5 border-b border-line py-6"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-strong text-ink-1">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      </span>
                      <div>
                        <h2 className="text-[16px] font-semibold text-ink-1">{title}</h2>
                        <p className="mt-1.5 text-[14.5px] leading-[1.65] text-ink-3">{body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <section
                className="panel p-6 shadow-[var(--shadow-lift)] sm:p-10"
                data-reveal
                style={cssVars({ "--d": 3 })}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[1.5rem] tracking-[-0.02em] text-ink-1">{tx.formTitle}</h2>
                  <span className="live-dot !h-1.5 !w-1.5 text-pass" aria-hidden />
                </div>
                <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {fields.slice(0, 2).map(({ key, label, placeholder, type, maxLength }) => (
                      <div key={key}>
                        <label htmlFor={key} className="mb-1.5 block text-[13.5px] font-medium text-ink-2">
                          {label}
                        </label>
                        <input
                          id={key}
                          type={type}
                          required
                          maxLength={maxLength}
                          autoComplete={key === "name" ? "name" : "email"}
                          value={form[key]}
                          onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                          placeholder={placeholder}
                          className={`${fieldClass} h-12`}
                        />
                      </div>
                    ))}
                  </div>
                  {fields.slice(2).map(({ key, label, placeholder, type, maxLength }) => (
                    <div key={key}>
                      <label htmlFor={key} className="mb-1.5 block text-[13.5px] font-medium text-ink-2">
                        {label}
                      </label>
                      <input
                        id={key}
                        type={type}
                        required
                        maxLength={maxLength}
                        autoComplete="off"
                        value={form[key]}
                        onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                        placeholder={placeholder}
                        className={`${fieldClass} h-12`}
                      />
                    </div>
                  ))}
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between">
                      <label htmlFor="message" className="block text-[13.5px] font-medium text-ink-2">
                        {tx.message}
                      </label>
                      <span className="num text-[11px] text-ink-4">{form.message.length}/5000</span>
                    </div>
                    <textarea
                      id="message"
                      required
                      maxLength={5000}
                      rows={6}
                      value={form.message}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, message: event.target.value }))
                      }
                      placeholder={tx.messagePlaceholder}
                      className={`${fieldClass} resize-y py-3 leading-[1.6]`}
                    />
                  </div>
                  {result && (
                    <div
                      role={result === "success" ? "status" : "alert"}
                      className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm"
                      style={{
                        color: result === "success" ? "var(--signal-pass)" : "var(--signal-fail)",
                        borderColor: `color-mix(in oklab, ${result === "success" ? "var(--signal-pass)" : "var(--signal-fail)"} 30%, transparent)`,
                        backgroundColor: `color-mix(in oklab, ${result === "success" ? "var(--signal-pass)" : "var(--signal-fail)"} 9%, transparent)`,
                      }}
                    >
                      {result === "success" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      {result === "success" ? tx.success : tx.failure}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary h-12 w-full text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? tx.sending : tx.send}
                    {result !== "success" && <ArrowRight className="btn-arrow h-4 w-4" />}
                    {result === "success" && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                </form>
              </section>
            </div>
          </div>
        </section>
      </main>
      <FooterWidget />
    </div>
  );
}
