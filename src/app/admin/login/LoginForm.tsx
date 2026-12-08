"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "../actions/auth";
import { inputCls } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      {state.error && <p role="alert" className="rounded-md bg-danger/10 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink-soft">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputCls} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink-soft">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}
