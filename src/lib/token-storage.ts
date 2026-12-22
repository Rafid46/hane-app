import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  clerkUserId: 'clerkUserId',
} as const;

type StorageKey = (typeof KEYS)[keyof typeof KEYS];

async function getItem(key: StorageKey): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function setItem(key: StorageKey, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {}
    return;
  }
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {}
}

async function removeItem(key: StorageKey): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {}
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {}
}

export const tokenStorage = {
  getAccessToken: () => getItem(KEYS.accessToken),
  setAccessToken: (token: string) => setItem(KEYS.accessToken, token),
  getRefreshToken: () => getItem(KEYS.refreshToken),
  setRefreshToken: (token: string) => setItem(KEYS.refreshToken, token),
  getClerkUserId: () => getItem(KEYS.clerkUserId),
  setClerkUserId: (userId: string) => setItem(KEYS.clerkUserId, userId),
  saveSession: async (accessToken: string, refreshToken: string, clerkUserId: string) => {
    await Promise.all([
      setItem(KEYS.accessToken, accessToken),
      setItem(KEYS.refreshToken, refreshToken),
      setItem(KEYS.clerkUserId, clerkUserId),
    ]);
  },
  clearAll: async () => {
    await Promise.all([
      removeItem(KEYS.accessToken),
      removeItem(KEYS.refreshToken),
      removeItem(KEYS.clerkUserId),
    ]);
  },
};
