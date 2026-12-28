export interface ApiEnv {
  VITE_API_BASE_URL?: string;
  DEV?: boolean;
}

export function resolveApiBaseUrl(env: ApiEnv = import.meta.env): string {
  const configured = env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return configured;
  }

  if (env.DEV) {
    return "/backend";
  }

  throw new Error(
    "VITE_API_BASE_URL must be configured for production builds",
  );
}
