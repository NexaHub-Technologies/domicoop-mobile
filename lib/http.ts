import Constants from "expo-constants";
import { session } from "./session";

const BASE_URL = Constants.expoConfig?.extra?.apiBaseUrl || process.env.EXPO_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  console.error("ERROR: EXPO_PUBLIC_API_BASE_URL is not defined.");
}

const apiHost = /^https?:\/\/([^/:?#]+?)\.?(?:[/:?#]|$)/i.exec(BASE_URL ?? "")?.[1];
if (__DEV__ && apiHost?.toLowerCase() === "api.domicoop.org") {
  throw new Error(
    "Development build points to production API (api.domicoop.org). Set EXPO_PUBLIC_API_BASE_URL to https://api-dev.domicoop.org/v1.",
  );
}

const REQUEST_TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  status: number;
  body?: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, headers: customHeaders } = options;
  if (!BASE_URL) {
    throw new ApiError(0, "API_BASE_URL is not configured.");
  }

  const isFormData = body instanceof FormData;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...customHeaders,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "AbortError";
    throw new ApiError(
      0,
      timedOut
        ? "Request timed out. Check your connection and try again."
        : "Network request failed. Check your connection and try again.",
    );
  } finally {
    clearTimeout(timeout);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  if (!isJson) {
    const text = await res.text();
    if (!res.ok)
      throw new ApiError(res.status, text.trim() || `Request failed: ${res.status}`, text);
    return text as unknown as T;
  }

  const data = (await res.json()) as T;
  if (!res.ok) {
    const err = data as { message?: string; error?: string } | null;
    throw new ApiError(
      res.status,
      err?.message || err?.error || `Request failed: ${res.status}`,
      data,
    );
  }
  return data;
}

type RefreshOutcome = "refreshed" | "expired" | "unavailable";
let refreshPromise: Promise<RefreshOutcome> | null = null;

const refreshSession = async (): Promise<RefreshOutcome> => {
  const refreshToken = await session.getRefreshToken();
  if (!refreshToken) return "expired";
  try {
    const data = await request<{ access_token: string; refresh_token: string }>("/auth/refresh", {
      method: "POST",
      body: { refresh_token: refreshToken },
    });
    await session.setTokens(data.access_token, data.refresh_token);
    return "refreshed";
  } catch (err) {
    return err instanceof ApiError && err.status === 401 ? "expired" : "unavailable";
  }
};

export async function authedRequest<T>(
  path: string,
  options: Omit<RequestOptions, "token"> = {},
): Promise<T> {
  const token = await session.getToken();
  if (!token) throw new ApiError(401, "Not authenticated");

  try {
    const result = await request<T>(path, { ...options, token });
    session.touch().catch(() => {});
    return result;
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) throw err;

    refreshPromise ??= refreshSession().finally(() => {
      refreshPromise = null;
    });
    const outcome = await refreshPromise;

    if (outcome === "expired") {
      await session.clearTokens();
      throw err;
    }
    if (outcome === "unavailable") throw err;

    const newToken = await session.getToken();
    const result = await request<T>(path, { ...options, token: newToken ?? undefined });
    session.touch().catch(() => {});
    return result;
  }
}
