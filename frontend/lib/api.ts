export type JsonRecord = Record<string, unknown>;

export class ApiError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

/**
 * Base path of the RentFlow API.
 *
 * - Relative (default) when the browser talks to a same-origin gateway that
 *   serves both the frontend and `/api/v1` (the Docker image, or a platform
 *   rewrite/proxy).
 * - Absolute when the API is deployed separately from the frontend, set with
 *   `NEXT_PUBLIC_API_BASE_URL=https://api.example.com` at build time.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}/api/v1${suffix}`;
}

let storedCsrfToken: string | null = null;
let storedAccessToken: string | null = null;
let storedRefreshToken: string | null = null;

function loadTokensFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    const csrf = localStorage.getItem("rf_csrf_token");
    if (csrf) storedCsrfToken = csrf;
    const access = localStorage.getItem("rf_access_token");
    if (access) storedAccessToken = access;
    const refresh = localStorage.getItem("rf_refresh_token");
    if (refresh) storedRefreshToken = refresh;
  } catch {
    // localStorage not available
  }
}

if (typeof window !== "undefined") {
  loadTokensFromStorage();
}

export function setCsrfToken(token: string | null) {
  storedCsrfToken = token;
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem("rf_csrf_token", token);
    else localStorage.removeItem("rf_csrf_token");
  } catch {
    // localStorage not available
  }
}

export function setAccessToken(token: string | null) {
  storedAccessToken = token;
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem("rf_access_token", token);
    else localStorage.removeItem("rf_access_token");
  } catch {
    // localStorage not available
  }
}

export function setRefreshToken(token: string | null) {
  storedRefreshToken = token;
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem("rf_refresh_token", token);
    else localStorage.removeItem("rf_refresh_token");
  } catch {
    // localStorage not available
  }
}

export function getRefreshToken(): string | null {
  return storedRefreshToken;
}

export function clearTokens() {
  setCsrfToken(null);
  setAccessToken(null);
  setRefreshToken(null);
}

function csrfCookie(): string | null {
  if (storedCsrfToken) return storedCsrfToken;
  if (typeof document === "undefined") return null;
  const part = document.cookie.split(";").map(value => value.trim()).find(value => value.startsWith("rf_csrf="));
  if (!part) return null;
  const raw = part.slice("rf_csrf=".length);
  try { return decodeURIComponent(raw); } catch { return raw; }
}

/**
 * Core API call with optional account_id injection for Super Admin account management.
 * If accountId is provided, it's appended as a query parameter.
 *
 * Authentication strategy:
 * - If access token is available (from login/register/refresh response), use Authorization header
 * - Otherwise fall back to cookie-based auth with CSRF token
 * - This supports both same-origin (cookies) and cross-origin (tokens) deployments
 */
export async function api<T = unknown>(path: string, init: RequestInit = {}, accountId?: string): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  // Use token-based auth if available (cross-origin friendly)
  // Otherwise fall back to cookie-based auth with CSRF
  const method = (init.method ?? "GET").toUpperCase();
  const isAuthEndpoint = path.startsWith("/auth/");
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (storedAccessToken && !isAuthEndpoint) {
    // Use Bearer token for authenticated requests (except auth endpoints which use cookies/body)
    headers.set("Authorization", `Bearer ${storedAccessToken}`);
  } else if (isMutation) {
    // Cookie-based auth with CSRF for mutations when no token
    const token = csrfCookie();
    if (token) headers.set("X-CSRF-Token", token);
  }

  let fullPath = path;
  if (accountId) {
    const separator = fullPath.includes("?") ? "&" : "?";
    fullPath = `${fullPath}${separator}account_id=${accountId}`;
  }

  const response = await fetch(apiUrl(fullPath), { ...init, headers, credentials: "include", cache: "no-store" });
  const contentType = response.headers.get("content-type") ?? "";
  let body: unknown = null;
  if (response.status !== 204) {
    body = contentType.includes("json")
      ? await response.json().catch(() => null)
      : await response.text().catch(() => "");
  }

  if (!response.ok) {
    const record = asRecord(body);
    const error = asRecord(record?.error);
    const code = stringValue(error?.code);
    const message = stringValue(error?.message ?? record?.message ?? record?.error) || `Request failed (${response.status})`;

    // If 401 and we have a refresh token, try to refresh and retry once
    if (response.status === 401 && storedRefreshToken && !isAuthEndpoint) {
      try {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          // Retry with new access token
          headers.set("Authorization", `Bearer ${storedAccessToken!}`);
          const retryResponse = await fetch(apiUrl(fullPath), { ...init, headers, credentials: "include", cache: "no-store" });
          const retryContentType = retryResponse.headers.get("content-type") ?? "";
          let retryBody: unknown = null;
          if (retryResponse.status !== 204) {
            retryBody = retryContentType.includes("json")
              ? await retryResponse.json().catch(() => null)
              : await retryResponse.text().catch(() => "");
          }
          if (retryResponse.ok) {
            const retryRecord = asRecord(retryBody);
            return (retryRecord && Object.prototype.hasOwnProperty.call(retryRecord, "data") ? retryRecord.data : retryBody) as T;
          }
          // If retry also fails, fall through to throw original error
        }
      } catch {
        // Refresh failed, fall through to throw original error
      }
    }

    throw new ApiError(message, response.status, body);
  }

  const record = asRecord(body);
  return (record && Object.prototype.hasOwnProperty.call(record, "data") ? record.data : body) as T;
}

async function refreshAccessToken(): Promise<boolean> {
  if (!storedRefreshToken) return false;
  try {
    const response = await fetch(apiUrl("/auth/refresh"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refreshToken: storedRefreshToken }),
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      clearTokens();
      return false;
    }
    const contentType = response.headers.get("content-type") ?? "";
    let body: unknown = null;
    if (response.status !== 204) {
      body = contentType.includes("json")
        ? await response.json().catch(() => null)
        : await response.text().catch(() => "");
    }
    const record = asRecord(body);
    const data = record && Object.prototype.hasOwnProperty.call(record, "data") ? record.data : body;
    const dataRecord = asRecord(data);
    if (dataRecord?.accessToken) setAccessToken(String(dataRecord.accessToken));
    if (dataRecord?.refreshToken) setRefreshToken(String(dataRecord.refreshToken));
    if (dataRecord?.csrfToken) setCsrfToken(String(dataRecord.csrfToken));
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

export function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : null;
}

export function stringValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

export function firstValue(record: unknown, keys: string[]): unknown {
  const source = asRecord(record);
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

export function collection(value: unknown, key?: string): JsonRecord[] {
  const asRows = (candidate: unknown): JsonRecord[] => Array.isArray(candidate)
    ? candidate.map(asRecord).filter((row): row is JsonRecord => row !== null)
    : [];
  const direct = asRows(value);
  if (direct.length || Array.isArray(value)) return direct;
  const record = asRecord(value);
  if (!record) return [];
  if (key && Object.prototype.hasOwnProperty.call(record, key)) return asRows(record[key]);
  for (const candidate of [record.data, record.items, record.results]) {
    if (Array.isArray(candidate)) return asRows(candidate);
  }
  return [];
}
