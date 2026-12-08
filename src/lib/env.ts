import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10).optional(),
  DATABASE_URL: z.string().min(10).optional(),
  DATABASE_SSL: z.enum(["require", "disable"]).default("require"),
  EMAIL_PROVIDER: z.enum(["none", "resend", "smtp"]).default("none"),
  EMAIL_FROM: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  RATE_LIMIT_SALT: z.string().min(16).optional(),
  ENQUIRY_MIN_FILL_MS: z.coerce.number().default(2500),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Never print values — only which keys are invalid.
  throw new Error(`Invalid environment variables: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
}

export const env = parsed.data;
export const hasDatabase = Boolean(env.DATABASE_URL);
export const hasSupabaseAuth = Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
