import Constants from "expo-constants";
import { session } from "./session";

const BASE_URL =
  Constants.expoConfig?.extra?.apiBaseUrl || process.env.EXPO_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  console.error(
    "ERROR: EXPO_PUBLIC_API_BASE_URL is not defined. Please set it in .env.development.local (see .env.example)",
  );
}

// Development code must never reach the production API, which holds real member
// data. EAS builds are checked by scripts/check-api-host.js.
const apiHost = /^https?:\/\/([^/:?#]+?)\.?(?:[/:?#]|$)/i.exec(BASE_URL ?? "")?.[1];
if (__DEV__ && apiHost?.toLowerCase() === "api.domicoop.org") {
  throw new Error(
    "This is a development build, but EXPO_PUBLIC_API_BASE_URL points to the production API (api.domicoop.org). " +
      "Set it to https://api-dev.domicoop.org/v1 in .env.development.local and restart Metro.",
  );
}

// Mobile networks can leave fetch hanging indefinitely without this.
const REQUEST_TIMEOUT_MS = 20000;

/** Error thrown for any failed request. `status` is the HTTP status code, or 0 for network/timeout failures. */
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

type RequestMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

type RequestOptions = {
  method?: RequestMethod;
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, headers: customHeaders } = options;

  if (!BASE_URL) {
    throw new ApiError(
      0,
      "API_BASE_URL is not configured. Please set EXPO_PUBLIC_API_BASE_URL in .env.development.local (see .env.example)",
    );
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
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(0, "Request timed out. Check your connection and try again.");
    }
    throw new ApiError(0, "Network request failed. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }

  const contentType = res.headers.get("content-type");
  let data: T;

  if (contentType?.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    if (!res.ok) {
      // The server sends thrown errors as plain text with no content type
      // (e.g. "Invalid OTP"), so surface that text as the message.
      const message = text.trim() || `Request failed: ${res.status}`;
      throw new ApiError(res.status, message, text);
    }
    data = text as unknown as T;
  }

  if (!res.ok) {
    let errorMessage = `Request failed: ${res.status}`;
    if (data) {
      const errorData = data as { message?: string; error?: string };
      if (errorData.message) errorMessage = errorData.message;
      else if (errorData.error) errorMessage = errorData.error;
    }
    throw new ApiError(res.status, errorMessage, data);
  }

  return data;
}

/**
 * - `refreshed`: new tokens are stored.
 * - `expired`: the refresh token is gone or the server answered 401; the
 *   session is dead.
 * - `unavailable`: rate-limited (429), offline or a server error; the
 *   session may still be good, so keep it and let the next request retry.
 */
type RefreshOutcome = "refreshed" | "expired" | "unavailable";

// Single in-flight refresh shared by all concurrent 401s.
let refreshPromise: Promise<RefreshOutcome> | null = null;

const refreshSession = async (): Promise<RefreshOutcome> => {
  const refreshToken = await session.getRefreshToken();
  if (!refreshToken) return "expired";

  try {
    const data = await request<{ access_token: string; refresh_token: string }>(
      "/auth/refresh",
      { method: "POST", body: { refresh_token: refreshToken } },
    );
    await session.setTokens(data.access_token, data.refresh_token);
    return "refreshed";
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return "expired";
    return "unavailable";
  }
};

/**
 * Authenticated request. On a 401 it refreshes the session once (de-duplicated
 * across concurrent requests) and retries. If the server rejects the refresh
 * token (401), the session is cleared; if the refresh only failed for now
 * (429, network, 5xx), the tokens are kept. Either way the original error is
 * rethrown.
 */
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

    if (!refreshPromise) {
      refreshPromise = refreshSession().finally(() => {
        refreshPromise = null;
      });
    }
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
