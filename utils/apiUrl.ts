import { Capacitor } from "@capacitor/core";

export const isAndroidApp = Capacitor.getPlatform() === "android" || import.meta.env.MODE === "android";

const normalizeBaseUrl = (value?: string): string => {
  if (!value) return "";
  return value.trim().replace(/\/+$/, "");
};

export const getApiBaseUrl = (): string => {
  return normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL) ||
    (isAndroidApp ? "https://for-codex.vercel.app" : "");
};

export const hasBackend = (): boolean => !isAndroidApp || Boolean(getApiBaseUrl());

export const supportsLiveSocket = (): boolean => {
  const origin = getApiBaseUrl() || window.location.origin;
  return hasBackend() && !new URL(origin).hostname.endsWith(".vercel.app");
};

export const resolveApiUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = getApiBaseUrl();
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
};

export const resolveWsUrl = (path: string): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = getApiBaseUrl();
  if (baseUrl) {
    const wsBase = baseUrl.replace(/^http:/i, "ws:").replace(/^https:/i, "wss:");
    return `${wsBase}${normalizedPath}`;
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}${normalizedPath}`;
};
