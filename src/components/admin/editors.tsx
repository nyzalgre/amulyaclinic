"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import { Plus, Trash2 } from "lucide-react";
import { inputCls } from "./ui";

/** Repeatable rows of named inputs — used for FAQs, opening hours, social links and credentials. */
export function Repeater({
  fields, initial, addLabel, checkboxName, checkboxLabel,
}: {
  fields: { name: string; label: string; multiline?: boolean; placeholder?: string }[];
  initial: Record<string, string | boolean>[];
  addLabel: string;
  checkboxName?: string;
  checkboxLabel?: string;
}) {
  const [rows, setRows] = useState<Record<string, string | boolean | number>[]>(() => initial.map((r, i) => ({ ...r, key: i })));
  const [next, setNext] = useState(initial.length);
  return (
    <div className="space-y-3">
      {rows.map((row, idx) => (
        <div key={String(row.key)} className="grid gap-3 rounded-md border border-line bg-ivory/40 p-3 sm:grid-cols-[1fr_auto]">
          <div className={`grid gap-3 ${fields.length > 1 && !fields.some((f) => f.multiline) ? "sm:grid-cols-2" : ""}`}>
            {fields.map((f) => (
              <label key={f.name} className="block text-[0.75rem] font-semibold text-ink-soft">
                {f.label}
                {f.multiline ? (
                  <textarea name={f.name} defaultValue={String(row[f.name] ?? "")} rows={3} className={`${inputCls} mt-1`} placeholder={f.placeholder} />
                ) : (
                  <input name={f.name} defaultValue={String(row[f.name] ?? "")} className={`${inputCls} mt-1`} placeholder={f.placeholder} />
                )}
              </label>
            ))}
            {checkboxName && (
              <label className="flex items-center gap-2 text-sm font-medium text-forest-800">
                <input type="checkbox" name={checkboxName} value={String(idx)} defaultChecked={Boolean(row.verified)} className="size-4 accent-forest-800" />
                {checkboxLabel}
              </label>
            )}
          </div>
          <button type="button" onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))} className="self-start rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger" aria-label="Remove row">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => { setRows((r) => [...r, { key: next }]); setNext((n) => n + 1); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
        <Plus className="size-4" /> {addLabel}
      </button>
    </div>
  );
}

/** Markdown textarea with an instant, sanitised preview. */
export function MarkdownField({ name, label, defaultValue, rows = 14, hint }: { name: string; label: string; defaultValue: string; rows?: number; hint?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const html = useMemo(
    () => (tab === "preview" ? DOMPurify.sanitize(marked.parse(value, { async: false }) as string) : ""),
    [value, tab],
  );
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={name} className="text-[0.8rem] font-semibold text-ink-soft">{label}</label>
        <div className="flex rounded-md border border-stone text-xs" role="tablist">
          {(["write", "preview"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-3 py-1 capitalize ${tab === t ? "bg-forest-900 text-ivory" : ""}`}>{t}</button>
          ))}
        </div>
      </div>
      <textarea id={name} name={name} value={value} onChange={(e) => setValue(e.target.value)} rows={rows} className={`${inputCls} font-mono text-[0.83rem] ${tab === "preview" ? "hidden" : ""}`} />
      {tab === "preview" && <div className="prose-clinic max-h-[32rem] overflow-y-auto rounded-md border border-stone bg-white p-4 text-[0.95rem]" dangerouslySetInnerHTML={{ __html: html }} />}
      {hint && <p className="mt-1 text-[0.75rem] text-muted">{hint}</p>}
    </div>
  );
}

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
const pretty = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace(/Md$/, " (markdown)");

/**
 * Edits a JSON content block as a friendly form: strings become inputs/textareas,
 * arrays of objects become repeatable groups. Staff never see raw JSON.
 */
export function ContentEditor({ initial }: { initial: Json }) {
  const [value, setValue] = useState<Json>(initial);
  const set = (path: (string | number)[], v: Json) => {
    if (!path.length) return setValue(v);
    setValue((prev) => {
      const copy = structuredClone(prev) as Json;
      let cur: Json = copy;
      path.slice(0, -1).forEach((p) => { cur = (cur as Record<string, Json>)[p as string]; });
      (cur as Record<string, Json>)[path[path.length - 1] as string] = v;
      return copy;
    });
  };

  const render = (v: Json, path: (string | number)[], label: string): React.ReactNode => {
    if (typeof v === "string") {
      const long = v.length > 90 || /md$/i.test(String(path[path.length - 1])) || label === "A" || label === "Body";
      return (
        <label key={path.join(".")} className="block text-[0.8rem] font-semibold text-ink-soft">
          {label}
          {long ? (
            <textarea value={v} rows={Math.min(18, Math.max(3, Math.ceil(v.length / 90)))} onChange={(e) => set(path, e.target.value)} className={`${inputCls} mt-1 font-normal`} />
          ) : (
            <input value={v} onChange={(e) => set(path, e.target.value)} className={`${inputCls} mt-1 font-normal`} />
          )}
        </label>
      );
    }
    if (typeof v === "boolean") {
      return (
        <label key={path.join(".")} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={v} onChange={(e) => set(path, e.target.checked)} className="size-4" /> {label}
        </label>
      );
    }
    if (Array.isArray(v)) {
      const template = v[0] && typeof v[0] === "object" ? Object.fromEntries(Object.keys(v[0] as object).map((k) => [k, ""])) : "";
      return (
        <fieldset key={path.join(".")} className="space-y-3">
          <legend className="text-[0.8rem] font-semibold text-ink-soft">{label}</legend>
          {v.map((item, i) => (
            <div key={i} className="relative space-y-3 rounded-md border border-line bg-ivory/40 p-3 pr-10">
              {render(item, [...path, i], `Item ${i + 1}`)}
              <button type="button" aria-label="Remove item" className="absolute top-2 right-2 rounded p-1.5 text-muted hover:text-danger" onClick={() => set(path, v.filter((_, j) => j !== i))}>
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button type="button" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline" onClick={() => set(path, [...v, structuredClone(template) as Json])}>
            <Plus className="size-4" /> Add item
          </button>
        </fieldset>
      );
    }
    if (v && typeof v === "object") {
      return (
        <div key={path.join(".")} className="space-y-4">
          {Object.entries(v).map(([k, child]) => render(child, [...path, k], k === "q" ? "Question" : k === "a" ? "Answer" : pretty(k)))}
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <input type="hidden" name="value" value={JSON.stringify(value)} />
      <div className="space-y-5">{render(value, [], "")}</div>
    </>
  );
}
