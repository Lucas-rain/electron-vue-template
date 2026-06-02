<template>
  <div class="flex flex-col gap-4 max-w-lg">
    <h4 class="text-base font-semibold">Language</h4>
    <a-radio-group v-model="lang" direction="vertical">
      <a-radio value="zh-CN">Chinese</a-radio>
      <a-radio value="en-US">English</a-radio>
    </a-radio-group>
    <a-button type="primary" class="w-24" @click="save">Save</a-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Message } from "@arco-design/web-vue";

import { useAuthStore } from "@/pages/auth/store";
import { type Lang, useLocaleStore } from "@/store/locale";

const authStore = useAuthStore();
const localeStore = useLocaleStore();
const lang = ref<Lang>(localeStore.lang || "zh-CN");

async function save() {
  localeStore.setLang(lang.value);
  await window.electronAPI?.ipcInvoke("app:set-language", lang.value);
  if (authStore.user) {
    await authStore.updateUser({ ...authStore.user, locale: lang.value });
  }
  Message.success("Language saved");
}
</script>
