export const API_BASE_URL = "http://localhost:3000";
export const POLL_INTERVAL_MS = 1200;
export const REQUEST_TIMEOUT_MS = 10000;
export const MAX_POLL_ATTEMPTS = 50; // ~60 seconds

export const THEME = {
  colors: {
    bg: "#ffffff",
    text: "#1a1a1a",
    muted: "#6b7280",
    accent: "#3b82f6",
    border: "#e5e7eb",
    success: "#10b981",
    danger: "#ef4444",
    light: "#f9fafb",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radii: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  textSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
} as const;
