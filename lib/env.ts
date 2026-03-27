import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    MONGODB_URI: z.string().url().optional().default("mongodb://127.0.0.1:27017/gpsai"),
    GROQ_API_KEY: z.string().min(1).optional().default(""),
    NEXTAUTH_SECRET: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z
        .string()
        .min(1)
        .default("dev-secret-change-me-min-32-chars-long!!")
    ),
    NEXTAUTH_URL: z.string().url().optional().default("http://localhost:3000"),
    GOOGLE_CLIENT_ID: z.string().optional().default(""),
    GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
    /** Comma-separated email domains allowed to sign in (e.g. greenwichschools.org). */
    ALLOWED_EMAIL_DOMAINS: z
      .string()
      .default("greenwichschools.org,greenwich.k12.ct.us"),
    SOCKET_SERVER_URL: z.string().url().optional().default("http://localhost:3001"),
    SOCKET_SECRET: z.string().optional().default(""),
    CRON_SECRET: z.string().optional().default(""),
    RESEND_API_KEY: z.string().optional().default(""),
    RESEND_FROM: z.string().email().optional().default("noreply@example.com"),
    R2_ACCOUNT_ID: z.string().optional().default(""),
    R2_ACCESS_KEY_ID: z.string().optional().default(""),
    R2_SECRET_ACCESS_KEY: z.string().optional().default(""),
    R2_BUCKET_NAME: z.string().optional().default("gpsai-media"),
    SENTRY_DSN: z.string().optional().default(""),
    AXIOM_TOKEN: z.string().optional().default(""),
    AXIOM_DATASET: z.string().optional().default("gpsai"),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url().optional().default("http://localhost:3000"),
    NEXT_PUBLIC_SOCKET_URL: z.string().url().optional().default("http://localhost:3001"),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
