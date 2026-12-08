"use client";

import { readAttribution } from "@/components/marketing/attribution";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitAppointment, submitContact } from "@/app/actions/enquiries";
import type { FormState } from "@/lib/validation";

const initial: FormState = { status: "idle" };

/** Records when the form was first shown (used by the server-side time-trap against bots). */
function useStartedAtRef() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.value) ref.current.value = String(Date.now());
  }, []);
  return ref;
}

function Field({
  name, label, error, children, hint, optional,
}: { name: string; label: string; error?: string; children: (id: string, describedBy?: string) => React.ReactNode; hint?: string; optional?: boolean }) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div data-field={name}>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children(id, describedBy)}
      {hint && !error && <p id={hintId} className="mt-1.5 text-[0.875rem] text-muted">{hint}</p>}
      {error && <p id={errId} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
      {pending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Sending…</> : label}
    </button>
  );
}

function useAttributionRef() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.value = readAttribution();
  }, []);
  return ref;
}

function AntiSpam({ sourcePage }: { sourcePage: string }) {
  const startedAt = useStartedAtRef();
  const attribution = useAttributionRef();
  return (
    <>
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      <input ref={attribution} type="hidden" name="attribution" defaultValue="" />
      <input type="hidden" name="sourcePage" value={sourcePage} />
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Company<input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
    </>
  );
}

function PrivacyAck({ error }: { error?: string }) {
  const id = useId();
  return (
    <div className="rounded-[6px] border border-line bg-porcelain p-4 text-[0.9375rem] leading-relaxed text-body">
      <p>
        <strong className="text-ink">Privacy notice.</strong> We use these details only to respond to your enquiry and arrange a consultation.
        Please don&apos;t include medical records, diagnoses or photographs. You can ask us to delete your details at any time.{" "}
        <Link href="/privacy-policy" className="underline underline-offset-2" target="_blank">Read the privacy policy</Link>.
      </p>
      <label htmlFor={id} className="mt-3 flex cursor-pointer items-start gap-3 font-medium text-ink">
        <input id={id} type="checkbox" name="privacyAck" required className="mt-1 size-[18px] shrink-0 accent-lagoon-deep" aria-invalid={Boolean(error)} />
        <span>I have read the privacy notice and agree to the clinic using my details to respond to this enquiry.</span>
      </label>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

function Success({ state, kind }: { state: Extract<FormState, { status: "success" }>; kind: "appointment" | "contact" }) {
  useEffect(() => {
    // Conversion signal for analytics (only reaches a provider if one is configured and consented)
    window.dispatchEvent(new CustomEvent("amulya:track", { detail: { event: kind === "appointment" ? "enquiry_submitted" : "contact_submitted" } }));
  }, [kind]);
  return (
    <div role="status" className="rounded-[var(--radius-card)] bg-lagoon-wash/60 p-8 sm:p-10">
      <CheckCircle2 className="size-8 text-lagoon-deep" aria-hidden />
      <h3 className="mt-4 text-[2rem] leading-tight">
        {kind === "appointment" ? "Thank you — your enquiry has been received." : "Thank you — your message has been sent."}
      </h3>
      {!state.reference.endsWith("RECEIVED") && (
        <p className="mt-3 text-ink-soft">Reference: <strong className="font-semibold tracking-wide text-ink">{state.reference}</strong></p>
      )}
      {kind === "appointment" ? (
        <p className="mt-4 max-w-xl leading-relaxed text-ink-soft">
          <strong className="text-ink">This is not yet a confirmed appointment.</strong> The clinic will contact you by phone to arrange a consultation time.
          {state.emailed ? " We've also emailed you an acknowledgement." : ""}
        </p>
      ) : (
        <p className="mt-4 max-w-xl leading-relaxed text-ink-soft">The clinic will reply using the contact details you provided.</p>
      )}
    </div>
  );
}

export function AppointmentForm({
  treatments, defaultTreatment, sourcePage,
}: { treatments: { slug: string; title: string }[]; defaultTreatment?: string; sourcePage: string }) {
  const [state, action] = useActionState(submitAppointment, initial);
  const fe = state.status === "error" ? state.fieldErrors ?? {} : {};
  const dateRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const d = new Date();
    if (dateRef.current) dateRef.current.min = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }, []);

  if (state.status === "success") return <Success state={state} kind="appointment" />;

  return (
    <form action={action} noValidate className="relative space-y-6">
      <AntiSpam sourcePage={sourcePage} />
      {state.status === "error" && <p role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">{state.message}</p>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="fullName" label="Full name" error={fe.fullName}>
          {(id, d) => <input id={id} name="fullName" autoComplete="name" required maxLength={120} className="field" aria-invalid={Boolean(fe.fullName)} aria-describedby={d} />}
        </Field>
        <Field name="phone" label="Mobile number" error={fe.phone}>
          {(id, d) => <input id={id} name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+91" className="field" aria-invalid={Boolean(fe.phone)} aria-describedby={d} />}
        </Field>
        <Field name="email" label="Email" error={fe.email}>
          {(id, d) => <input id={id} name="email" type="email" autoComplete="email" required className="field" aria-invalid={Boolean(fe.email)} aria-describedby={d} />}
        </Field>
        <Field name="treatment" label="Treatment of interest" error={fe.treatment} optional>
          {(id, d) => (
            <select id={id} name="treatment" defaultValue={defaultTreatment ?? ""} className="field" aria-describedby={d}>
              <option value="">Not sure yet</option>
              <option value="general">General consultation</option>
              {treatments.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}
            </select>
          )}
        </Field>
        <Field name="preferredDate" label="Preferred date" error={fe.preferredDate} optional hint="The clinic will confirm an available time with you.">
          {(id, d) => <input ref={dateRef} id={id} name="preferredDate" type="date" className="field" aria-invalid={Boolean(fe.preferredDate)} aria-describedby={d} />}
        </Field>
        <fieldset data-field="timePreference">
          <legend className="field-label">Preferred time of day</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {[["any", "Any time"], ["morning", "Morning"], ["afternoon", "Afternoon"], ["evening", "Evening"]].map(([v, l]) => (
              <label key={v} className="cursor-pointer">
                <input type="radio" name="timePreference" value={v} defaultChecked={v === "any"} className="peer sr-only" />
                <span className="inline-block inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-[0.9375rem] text-ink transition-colors hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-porcelain peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lagoon">{l}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <Field name="message" label="Message" error={fe.message} optional hint="A short note only — please don't share medical details here.">
        {(id, d) => <textarea id={id} name="message" rows={3} maxLength={1500} className="field resize-y" aria-describedby={d} />}
      </Field>
      <PrivacyAck error={fe.privacyAck} />
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Submit label="Send enquiry" />
        <p className="text-[0.875rem] text-muted">An enquiry is not a confirmed appointment.</p>
      </div>
    </form>
  );
}

export function ContactForm({ sourcePage }: { sourcePage: string }) {
  const [state, action] = useActionState(submitContact, initial);
  const fe = state.status === "error" ? state.fieldErrors ?? {} : {};
  if (state.status === "success") return <Success state={state} kind="contact" />;
  return (
    <form action={action} noValidate className="relative space-y-6">
      <AntiSpam sourcePage={sourcePage} />
      {state.status === "error" && <p role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">{state.message}</p>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="fullName" label="Name" error={fe.fullName}>
          {(id, d) => <input id={id} name="fullName" autoComplete="name" required className="field" aria-invalid={Boolean(fe.fullName)} aria-describedby={d} />}
        </Field>
        <Field name="subject" label="Subject" optional error={fe.subject}>
          {(id, d) => <input id={id} name="subject" maxLength={160} className="field" aria-describedby={d} />}
        </Field>
        <Field name="phone" label="Mobile number" error={fe.phone} hint="Phone or email — at least one.">
          {(id, d) => <input id={id} name="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" aria-invalid={Boolean(fe.phone)} aria-describedby={d} />}
        </Field>
        <Field name="email" label="Email" error={fe.email}>
          {(id, d) => <input id={id} name="email" type="email" autoComplete="email" className="field" aria-invalid={Boolean(fe.email)} aria-describedby={d} />}
        </Field>
      </div>
      <Field name="message" label="Message" error={fe.message} hint="Please don't include medical records or photographs.">
        {(id, d) => <textarea id={id} name="message" rows={4} required maxLength={2000} className="field resize-y" aria-invalid={Boolean(fe.message)} aria-describedby={d} />}
      </Field>
      <PrivacyAck error={fe.privacyAck} />
      <Submit label="Send message" />
    </form>
  );
}
