"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { hasSupabaseAuth } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { supabaseServer } from "@/lib/supabase/server";

export type LoginState = { error?: string };

const schema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!hasSupabaseAuth) return { error: "Authentication is not configured on this server." };
  if (!(await rateLimit("admin-login", 8, 900))) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  const parsed = schema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email address and password." };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Incorrect email or password." }; // generic: never reveal which part failed
  redirect("/admin");
}

export async function signOut() {
  if (hasSupabaseAuth) {
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
