"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { btn } from "./ui";

export function SubmitButton({ children, variant = "primary", confirm, name, value }: {
  children: React.ReactNode; variant?: keyof typeof btn; confirm?: string; name?: string; value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={btn[variant]}
      onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
