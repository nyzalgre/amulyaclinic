import Image from "next/image";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth";
import { hasSupabaseAuth } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getStaff()) redirect("/admin");
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest-950 lg:block">
        <Image src="/images/doctor/dr-sobti-consultation.webp" alt="" fill className="object-cover opacity-40" sizes="50vw" />
        <div className="absolute bottom-12 left-12 right-12 text-ivory">
          <p className="font-serif text-5xl leading-tight">Amulya Clinic</p>
          <p className="mt-3 text-ivory/70">Private staff area. Access is logged.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-sans text-2xl font-bold text-forest-950">Staff sign in</h1>
          <p className="mt-2 text-sm text-muted">Use the account created for you by the clinic administrator.</p>
          {!hasSupabaseAuth && (
            <p className="mt-6 rounded-md bg-bronze-100 px-4 py-3 text-sm text-bronze-700">
              Supabase is not configured. Set the environment variables described in docs/ADMIN_SETUP.md.
            </p>
          )}
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
