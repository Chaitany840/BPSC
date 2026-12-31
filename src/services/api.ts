import axios from 'axios';

const EXPLICIT_API_URL = import.meta.env.VITE_API_URL as string | undefined;

export const API_BASE_URL = EXPLICIT_API_URL || 'http://localhost:5000/api';

const isNativeApp =
  typeof window !== 'undefined' &&
  Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());

const isLocalHost =
  typeof window !== 'undefined' &&
  !isNativeApp &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send HTTP-only auth cookies automatically
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const checkBackendHealth = async (): Promise<boolean> => {
  // Avoid mixed-content localhost probes when deployed without VITE_API_URL
  if (!EXPLICIT_API_URL && !isLocalHost) {
    return false;
  }
  try {
    const res = await api.get('/health', { timeout: 2500 });
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
};
