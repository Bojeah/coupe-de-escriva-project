export const REQUIRED_ENV_VARS = [
  'DB_URI',
  'JWT_SECRET',
  'JWT_TIME',
  'CLIENT_URL',
  'SERVER_URL',
] as const;

export function validateRequiredEnv(
  env: Record<string, string | undefined> = process.env,
): void {
  const missing = REQUIRED_ENV_VARS.filter(
    (key) => !env[key] || env[key]!.trim().length === 0,
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }
}
