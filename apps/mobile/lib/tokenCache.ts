import * as SecureStore from 'expo-secure-store';

// Clerk hands us opaque session keys; prefix so they never collide with our own data.
const PREFIX = 'clerk.';

export const tokenCache = {
  async getToken(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(PREFIX + key);
  },
  async saveToken(key: string, token: string): Promise<void> {
    await SecureStore.setItemAsync(PREFIX + key, token);
  },
  async clearToken(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(PREFIX + key);
  },
};
