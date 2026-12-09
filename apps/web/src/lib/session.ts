import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type Operator = {
  id: string;
  organisationId: string;
};

export type OperatorSession = {
  operator?: Operator;
};

const unsafeSecretPatterns = [
  "replace-with",
  "change-me",
  "changeme",
  "example",
  "your-secret",
  "your-api",
  "long-random",
];

export function isUsableSecret(
  value: string | undefined,
  minimumLength = 32,
): value is string {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  if (normalized.length < minimumLength) return false;
  return !unsafeSecretPatterns.some((pattern) => normalized.includes(pattern));
}

export function getConfigurationIssues(): string[] {
  const issues: string[] = [];
  if (!process.env.DATABASE_URL) issues.push("DATABASE_URL");
  if (!isUsableSecret(process.env.SENTINELX_SESSION_SECRET)) {
    issues.push("SENTINELX_SESSION_SECRET (unique random value, at least 32 characters)");
  }
  if (!process.env.SENTINELX_OPERATOR_PASSWORD_HASH?.startsWith("$argon2id$")) {
    issues.push("SENTINELX_OPERATOR_PASSWORD_HASH (Argon2id hash)");
  }
  if (!process.env.SENTINELX_ORGANISATION_ID) issues.push("SENTINELX_ORGANISATION_ID");
  if (!isUsableSecret(process.env.SENTINELX_INGESTION_API_KEY)) {
    issues.push("SENTINELX_INGESTION_API_KEY (unique random value, at least 32 characters)");
  }
  return issues;
}

function sessionOptions(): SessionOptions {
  const password = process.env.SENTINELX_SESSION_SECRET;
  if (!isUsableSecret(password)) {
    throw new Error("SENTINELX_SESSION_SECRET must be a unique random value of at least 32 characters.");
  }

  return {
    cookieName: "sentinelx_session",
    password,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    },
  };
}

export async function getOperatorSession() {
  return getIronSession<OperatorSession>(await cookies(), sessionOptions());
}

export async function getOperator(): Promise<Operator | null> {
  const session = await getOperatorSession();
  return session.operator ?? null;
}
