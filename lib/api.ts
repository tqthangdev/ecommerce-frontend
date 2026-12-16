// lib/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAuthStore, User } from "@/stores/auth.store";
import { useServerStore } from "@/stores/server.store";
import { msg } from "@/lib/messages";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  traceId?: string;
  timestamp?: string;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const refreshApi = axios.create({
  baseURL: "",
  withCredentials: true,
});

async function refreshAccessToken(): Promise<string> {
  const res = await refreshApi.post<
    ApiResponse<{
      accessToken: string;
      user: User;
    }>
  >("/api/auth/refresh", {});

  const { accessToken, user } = res.data.data;

  useAuthStore.getState().setAuth(user, accessToken);
  useServerStore.getState().setOnline();

  return accessToken;
}

const AUTH_ENDPOINTS_EXCLUDED_FROM_REFRESH = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

export function clearAuth() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("auth-storage");

  useAuthStore.setState({
    user: null,
    accessToken: null,
    hasSession: false,
  });
}

function isInvalidSessionError(error: unknown): boolean {
  return axios.isAxiosError(error) &&
    (error.response?.status === 401 || error.response?.status === 403);
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

let isRefreshing = false;

let pendingQueue: Array<(token: string | null) => void> = [];

export async function restoreAccessToken(): Promise<boolean> {
  const { accessToken, hasSession } = useAuthStore.getState();

  if (accessToken) {
    return true;
  }

  if (!hasSession) {
    return false;
  }

  try {
    await refreshAccessToken();
    return true;
  } catch (error) {
    if (isInvalidSessionError(error)) {
      clearAuth();
    }

    if (
      axios.isAxiosError(error) &&
      (!error.response || error.response.status >= 500)
    ) {
      useServerStore.getState().setOffline();
    } else {
      useServerStore.getState().setOnline();
    }

    return false;
  }
}

api.interceptors.response.use(
  (response) => {
    useServerStore.getState().setOnline();
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // A cancelled request (for example, when leaving the Orders page) is not
    // evidence that the backend is offline. Handle it before checking response.
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      useServerStore.getState().setOffline();

      return Promise.resolve({
        data: {
          success: false,
          message: msg.serverUnavailable,
          data: null,
        },
      });
    }

    const isExcludedFromRefresh = AUTH_ENDPOINTS_EXCLUDED_FROM_REFRESH.some((
      path,
    ) => originalRequest.url?.includes(path));

    if (
      error.response.status !== 401 ||
      originalRequest._retry ||
      isExcludedFromRefresh ||
      !useAuthStore.getState().hasSession
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) {
            reject(new Error("Session expired."));
            return;
          }

          originalRequest.headers.set("Authorization", `Bearer ${token}`);

          resolve(api(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      const accessToken = await refreshAccessToken();

      pendingQueue.forEach((callback) => {
        callback(accessToken);
      });

      pendingQueue = [];

      originalRequest.headers.set("Authorization", `Bearer ${accessToken}`);

      return api(originalRequest);
    } catch (err) {
      console.error("Refresh failed:", err);

      pendingQueue.forEach((callback) => {
        callback(null);
      });

      pendingQueue = [];

      if (
        axios.isAxiosError(err) &&
        (!err.response || err.response.status >= 500)
      ) {
        useServerStore.getState().setOffline();
      }

      if (isInvalidSessionError(err)) {
        clearAuth();

        if (
          typeof window !== "undefined" && window.location.pathname !== "/login"
        ) {
          window.location.href = "/login";
        }
      }

      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  },
);

function safeErrorText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  // Reject HTML documents/fragments before normalization; never expose markup.
  if (
    /<!doctype\s+html|<html\b|<head\b|<body\b|<script\b|<style\b|<\/?[a-z][^>]*>/i
      .test(raw)
  ) return undefined;
  const text = raw.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
  if (!text || text.length > 500) return undefined;
  if (/stack trace| at [\w.$]+ \(.*:\d+:\d+\)/i.test(text)) return undefined;
  if (
    /bearer\s+[a-z0-9._~-]+|access[_ -]?token|refresh[_ -]?token|password\s*[:=]/i
      .test(text)
  ) return undefined;
  return text;
}

function extractErrorText(value: unknown, depth = 0): string | undefined {
  if (depth > 3 || value == null) return undefined;
  const direct = safeErrorText(value);
  if (direct) return direct;
  if (Array.isArray(value)) {
    const messages = value.map((item) => extractErrorText(item, depth + 1))
      .filter((item): item is string => !!item);
    return messages.length ? [...new Set(messages)].join("; ") : undefined;
  }
  if (typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  for (
    const key of ["message", "defaultMessage", "detail", "error", "reason"]
  ) {
    const message = extractErrorText(record[key], depth + 1);
    if (message) return message;
  }
  for (
    const key of ["errors", "fieldErrors", "violations", "details", "data"]
  ) {
    const message = extractErrorText(record[key], depth + 1);
    if (message) return message;
  }
  const fieldMessages = Object.entries(record).map(([field, item]) => {
    const message = extractErrorText(item, depth + 1);
    return message ? field + ": " + message : undefined;
  }).filter((item): item is string => !!item);
  return fieldMessages.length ? fieldMessages.join("; ") : undefined;
}

function extractValidationDetails(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const details = ["errors", "fieldErrors", "violations", "details"].map((
    key,
  ) => extractErrorText(record[key])).filter((message): message is string =>
    !!message
  );
  return details.length ? [...new Set(details)].join("; ") : undefined;
}

export function getErrorMessage(err: unknown): string {
  if (axios.isCancel(err)) return "";
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const data = err.response?.data;
    const record = data && typeof data === "object"
      ? data as Record<string, unknown>
      : undefined;
    const topLevelMessage = safeErrorText(record?.message);
    const validationDetails = extractValidationDetails(data);
    const message =
      [topLevelMessage, validationDetails].filter((item): item is string =>
        !!item
      ).filter((item, index, all) => all.indexOf(item) === index).join(" · ") ||
      extractErrorText(data);
    let fallback: string;
    switch (status) {
      case 401:
        fallback = msg.sessionExpired;
        break;
      case 403:
        fallback = msg.noPermission;
        break;
      case 404:
        fallback = msg.resourceNotFound;
        break;
      case 429:
        fallback = msg.tooManyAttempts;
        break;
      case 500:
        fallback = msg.internalServerError;
        break;
      default:
        fallback = err.response ? msg.requestFailed : msg.unableToConnect;
    }
    const parts = [message || fallback];
    if (status) parts.push("HTTP " + status);
    const traceId = safeErrorText(record?.traceId);
    if (traceId) parts.push("Trace ID: " + traceId);
    return parts.join(" · ");
  }
  const message = err instanceof Error ? safeErrorText(err.message) : undefined;
  return message || msg.somethingWentWrong;
}
