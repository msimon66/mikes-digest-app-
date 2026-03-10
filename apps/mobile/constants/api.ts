// API base URL — set EXPO_PUBLIC_API_URL in .env or .env.local
// For dev: your machine's LAN IP (e.g. http://192.168.1.x:3004)
// Never use localhost from a physical device
export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3004';

export const ENDPOINTS = {
  digestSync: `${API_BASE}/api/digest/sync`,
  deepDive: `${API_BASE}/api/digest/deep-dive`,
  search: `${API_BASE}/api/search`,
  chat: `${API_BASE}/api/chat`,
} as const;
