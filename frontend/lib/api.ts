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

function loadCsrfTokenFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    const token = localStorage.getItem("rf_csrf_token");
    if (token) storedCsrfToken = token;
  } catch {
    // localStorage not available
  }
}

if (typeof window !== "undefined") {
  loadCsrfTokenFromStorage();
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
 */
export async function api<T = unknown>(path: string, init: RequestInit = {}, accountId?: string): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  const method = (init.method ?? "GET").toUpperCase();
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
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
    // If CSRF token mismatch, clear stored token and retry once
    if (response.status === 403 && code === "csrf_failed") {
      setCsrfToken(null);
      // Retry once with fresh token (will be empty, so no X-CSRF-Token header)
      const retryResponse = await fetch(apiUrl(fullPath), { ...init, headers, credentials: "include", cache: "no-store" });
      if (retryResponse.ok) {
        const retryContentType = retryResponse.headers.get("content-type") ?? "";
        let retryBody: unknown = null;
        if (retryResponse.status !== 204) {
          retryBody = retryContentType.includes("json")
            ? await retryResponse.json().catch(() => null)
            : await retryResponse.text().catch(() => "");
        }
        const retryRecord = asRecord(retryBody);
        return (retryRecord && Object.prototype.hasOwnProperty.call(retryRecord, "data") ? retryRecord.data : retryBody) as T;
      }
    }
    throw new ApiError(message, response.status, body);
  }
  const record = asRecord(body);
  return (record && Object.prototype.hasOwnProperty.call(record, "data") ? record.data : body) as T;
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
