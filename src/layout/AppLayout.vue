<template>
  <a-layout class="min-h-screen">
    <!-- Header -->
    <a-layout-header class="app-shell-header">
      <div class="app-shell-header-content">
        <div class="flex items-center gap-3">
          <span class="text-lg font-semibold text-gray-800">{{ t("appTitle") }}</span>
          <span class="text-sm text-gray-400">{{ authStore.user?.nickname ?? "Guest" }}</span>
        </div>
        <div class="flex items-center gap-2">
          <a-button @click="router.push('/app/profile')">{{ t("profile") }}</a-button>
          <a-button @click="router.push('/app/language')">{{ t("language") }}</a-button>
          <a-button @click="router.push('/app/change-password')">{{
            t("changePassword")
          }}</a-button>
          <a-button status="danger" @click="handleLogout">{{ t("logout") }}</a-button>
        </div>
      </div>
    </a-layout-header>

    <!-- Content -->
    <a-layout-content class="app-shell-content">
      <!-- Nav menu -->
      <a-menu mode="horizontal" :selected-keys="[route.path]" class="mb-4">
        <a-menu-item key="/app/home" @click="router.push('/app/home')">
          {{ t("home") }}
        </a-menu-item>
      </a-menu>

      <!-- Page panel -->
      <div class="app-shell-panel">
        <router-view />
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from "vue-router";

import { useAuthStore } from "@/pages/auth/store";
import { useLocaleStore } from "@/store/locale";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const localeStore = useLocaleStore();
const t = (key: Parameters<typeof localeStore.t>[0]) => localeStore.t(key);

async function handleLogout() {
  await authStore.logout();
  const reopenedAuthWindow = await window.electronAPI?.ipcInvoke<boolean>("auth:logout");
  if (!reopenedAuthWindow) {
    await router.replace("/login");
  }
}
</script>

<style scoped>
.app-shell-header {
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e9f2;
  padding: 0;
}

.app-shell-header-content {
  max-width: 1200px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.app-shell-content {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
}

.app-shell-panel {
  margin-top: 0;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 30px rgba(14, 24, 44, 0.08);
  padding: 16px;
}
</style>
