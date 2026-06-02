import { defineStore } from "pinia";
import { ref } from "vue";
import localforage from "localforage";

import type { AuthUser } from "./types";

const tokenKey = "mock_auth_token";
const userKey = "mock_auth_user";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string>("");
  const user = ref<AuthUser | null>(null);
  const initialized = ref<boolean>(false);

  async function initialize() {
    const [storedToken, storedUser] = await Promise.all([
      localforage.getItem<string>(tokenKey),
      localforage.getItem<AuthUser>(userKey),
    ]);
    token.value = storedToken ?? "";
    user.value = storedUser ?? null;
    initialized.value = true;
  }

  async function setSession(newToken: string, newUser: AuthUser) {
    await Promise.all([
      localforage.setItem(tokenKey, newToken),
      localforage.setItem(userKey, newUser),
    ]);
    token.value = newToken;
    user.value = newUser;
  }

  async function updateUser(newUser: AuthUser) {
    await localforage.setItem(userKey, newUser);
    user.value = newUser;
  }

  async function logout() {
    await Promise.all([localforage.removeItem(tokenKey), localforage.removeItem(userKey)]);
    token.value = "";
    user.value = null;
  }

  return { token, user, initialized, initialize, setSession, updateUser, logout };
});
