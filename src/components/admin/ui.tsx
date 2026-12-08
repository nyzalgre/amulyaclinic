import Link from "next/link";
import clsx from "clsx";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-sans text-2xl font-bold tracking-tight text-forest-950">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, description }: { children: React.ReactNode; className?: string; title?: string; description?: string }) {
  return (
    <section className={clsx("rounded-lg border border-line bg-white p-5 sm:p-6", className)}>
      {title && <h2 className="font-sans text-base font-bold text-forest-950">{title}</h2>}
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className={title || description ? "mt-5" : ""}>{children}</div>
    </section>
  );
}

const tones: Record<string, string> = {
  new: "bg-bronze-100 text-bronze-700",
  contacted: "bg-forest-100 text-forest-700",
  scheduled: "bg-forest-700 text-ivory",
  closed: "bg-stone/50 text-ink-soft",
  spam: "bg-danger/10 text-danger",
  draft: "bg-stone/50 text-ink-soft",
  published: "bg-forest-100 text-forest-700",
  archived: "bg-stone/40 text-muted",
  pending: "bg-bronze-100 text-bronze-700",
  approved: "bg-forest-700 text-ivory",
  changes_requested: "bg-danger/10 text-danger",
  open: "bg-bronze-100 text-bronze-700",
  resolved: "bg-forest-100 text-forest-700",
  verified: "bg-forest-100 text-forest-700",
  not_cleared: "bg-danger/10 text-danger",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold whitespace-nowrap", tones[value] ?? "bg-stone/40 text-ink-soft")}>
      {label ?? value.replace(/_/g, " ")}
    </span>
  );
}

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (!saved && !error) return null;
  return (
    <p role="status" className={clsx("mb-6 rounded-md px-4 py-3 text-sm font-medium", error ? "bg-danger/10 text-danger" : "bg-forest-100 text-forest-800")}>
      {error ?? (saved === "1" ? "Changes saved." : saved)}
    </p>
  );
}

export const inputCls =
  "w-full rounded-md border border-stone bg-white px-3 py-2 text-sm text-ink shadow-xs focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15";

export function Field({ label, name, children, hint, className }: { label: string; name?: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[0.75rem] text-muted">{hint}</p>}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const { label, hint, className, ...rest } = props;
  return (
    <Field label={label} name={rest.id ?? rest.name} hint={hint} className={className}>
      <input id={rest.id ?? rest.name} className={inputCls} {...rest} />
    </Field>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string }) {
  const { label, hint, className, rows = 4, ...rest } = props;
  return (
    <Field label={label} name={rest.id ?? rest.name} hint={hint} className={className}>
      <textarea id={rest.id ?? rest.name} rows={rows} className={clsx(inputCls, "font-[inherit] leading-relaxed")} {...rest} />
    </Field>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { value: string; label: string }[]; hint?: string }) {
  const { label, options, hint, className, ...rest } = props;
  return (
    <Field label={label} name={rest.id ?? rest.name} hint={hint} className={className}>
      <select id={rest.id ?? rest.name} className={inputCls} {...rest}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Pagination({ page, total, perPage, base }: { page: number; total: number; perPage: number; base: string }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (pages <= 1) return null;
  const href = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
      <span className="text-muted">Page {page} of {pages} · {total} records</span>
      <div className="flex gap-2">
        {page > 1 && <Link className="rounded-md border border-stone px-3 py-1.5 hover:bg-ivory" href={href(page - 1)}>Previous</Link>}
        {page < pages && <Link className="rounded-md border border-stone px-3 py-1.5 hover:bg-ivory" href={href(page + 1)}>Next</Link>}
      </div>
    </nav>
  );
}

export const btn = {
  primary: "inline-flex items-center gap-2 rounded-md bg-forest-900 px-4 py-2 text-sm font-semibold text-ivory hover:bg-forest-700 disabled:opacity-60",
  secondary: "inline-flex items-center gap-2 rounded-md border border-stone bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-ivory",
  danger: "inline-flex items-center gap-2 rounded-md border border-danger/30 bg-white px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/5",
};

export const fmtDateTime = (d: string | Date) =>
  new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
export const fmtDate = (d: string | Date | null) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";
