<template>
  <div class="auth-dialog-shell">
    <!-- Electron titlebar -->
    <div v-if="inElectron" class="auth-window-titlebar">
      <div class="auth-window-meta">
        <span class="auth-window-app-icon" aria-hidden="true">🔐</span>
        <span class="auth-window-title">Account Access</span>
        <a-tag :color="envColor" size="small">{{ envLabel }}</a-tag>
      </div>
      <div class="auth-window-actions">
        <a-button
          type="text"
          size="mini"
          aria-label="Minimize login window"
          @click="minimizeWindow"
        >
          <template #icon><icon-minus /></template>
        </a-button>
        <a-button
          type="text"
          size="mini"
          status="danger"
          aria-label="Close login window"
          @click="closeWindow"
        >
          <template #icon><icon-close /></template>
        </a-button>
      </div>
    </div>

    <!-- Card -->
    <a-card :bordered="false" class="auth-dialog-card">
      <div class="flex flex-col gap-4 w-full">
        <div>
          <h3 class="text-xl font-semibold mb-1">{{ title }}</h3>
          <p v-if="desc" class="text-sm text-gray-400">{{ desc }}</p>
        </div>
        <slot />
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  title: string;
  desc?: string;
}>();

const inElectron = !!window.electronAPI;
const appEnv = window.electronAPI?.getAppEnv?.() ?? "web";
const envLabel = appEnv.toUpperCase();

const envColor = computed(() => {
  if (appEnv === "production") return "red";
  if (appEnv === "test") return "orange";
  if (appEnv === "development") return "green";
  return "gray";
});

function minimizeWindow() {
  window.electronAPI?.authWindowControl("minimize");
}
function closeWindow() {
  window.electronAPI?.authWindowControl("close");
}

// suppress unused warning
void props;
</script>

<style scoped>
.auth-dialog-shell {
  width: 420px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(14, 24, 44, 0.15);
  background: #fff;
}

.auth-window-titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #f7f8fa;
  border-bottom: 1px solid #e5e9f2;
  -webkit-app-region: drag;
}

.auth-window-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.auth-window-app-icon {
  font-size: 16px;
}

.auth-window-title {
  font-size: 13px;
  font-weight: 500;
  color: #4e5969;
}

.auth-window-actions {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.auth-dialog-card {
  border-radius: 0;
}
</style>
