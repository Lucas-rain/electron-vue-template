<template>
  <AuthScaffold :title="t('login')" desc="Mock account can login directly">
    <div class="flex flex-col gap-3">
      <a-radio-group v-model="mode" type="button" :style="{ width: '100%' }">
        <a-radio value="password">{{ t("login") }}</a-radio>
        <a-radio value="code">{{ t("verifyCodeLogin") }}</a-radio>
      </a-radio-group>

      <a-form ref="formRef" :model="form" layout="vertical">
        <a-form-item field="account" label="Account" :rules="[{ required: true }]">
          <a-input v-model="form.account" placeholder="phone or email" />
        </a-form-item>
        <a-form-item
          v-if="mode === 'password'"
          field="password"
          label="Password"
          :rules="[{ required: true }]"
        >
          <a-input-password v-model="form.password" placeholder="password" />
        </a-form-item>
        <a-form-item
          v-else
          field="code"
          :label="`Code (mock: ${getMockCode()})`"
          :rules="[{ required: true }]"
        >
          <a-input v-model="form.code" placeholder="verification code" />
        </a-form-item>
        <a-button type="primary" long :loading="submitting" @click="onSubmit">
          {{ t("enterApp") }}
        </a-button>
      </a-form>

      <div class="flex flex-wrap gap-1">
        <a-button type="text" @click="router.push('/register/phone')">{{
          t("phoneRegister")
        }}</a-button>
        <a-button type="text" @click="router.push('/register/email')">{{
          t("emailRegister")
        }}</a-button>
        <a-button type="text" @click="router.push('/forgot-password')">{{
          t("forgotPassword")
        }}</a-button>
      </div>
      <p class="text-xs text-gray-400">Mock account: 123456 / 123456 or admin@example.com 123456</p>
    </div>
  </AuthScaffold>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";

import { getMockCode } from "@/pages/auth/mock";
import { loginByPassword, loginByCode } from "@/pages/auth/api";
import AuthScaffold from "@/pages/auth/components/AuthScaffold.vue";
import { useAuthStore } from "@/pages/auth/store";
import { useLocaleStore } from "@/store/locale";

type LoginMode = "password" | "code";

const router = useRouter();
const authStore = useAuthStore();
const localeStore = useLocaleStore();
const t = (key: Parameters<typeof localeStore.t>[0]) => localeStore.t(key);

const formRef = ref();
const mode = ref<LoginMode>("password");
const submitting = ref(false);
const form = reactive({ account: "", password: "", code: "" });

onMounted(async () => {
  if (!authStore.initialized) {
    await authStore.initialize();
  }
});

async function onSubmit() {
  try {
    const errors = await formRef.value?.validate();
    if (errors) return;
    submitting.value = true;
    const result =
      mode.value === "password"
        ? await loginByPassword(form.account, form.password)
        : await loginByCode(form.account, form.code);
    await authStore.setSession(result.token, result.user);
    if (!window.electronAPI) {
      await router.replace("/app/home");
    }
    Message.success("Login success");
  } catch (error) {
    const text = error instanceof Error ? error.message : "Login failed";
    Message.error(text);
  } finally {
    submitting.value = false;
  }
}
</script>
