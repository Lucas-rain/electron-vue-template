<template>
  <AuthScaffold title="Forgot Password" desc="验证码固定为 123456，仅用于流程验证">
    <a-form ref="formRef" :model="form" layout="vertical">
      <a-form-item field="account" label="Phone or Email" :rules="[{ required: true }]">
        <a-input v-model="form.account" />
      </a-form-item>
      <a-form-item
        field="code"
        :label="`Code (mock: ${getMockCode()})`"
        :rules="[{ required: true }]"
      >
        <a-input v-model="form.code" />
      </a-form-item>
      <a-form-item field="password" label="New Password" :rules="[{ required: true }]">
        <a-input-password v-model="form.password" />
      </a-form-item>
      <div class="flex gap-2">
        <a-button type="primary" :loading="submitting" @click="submit">Submit</a-button>
        <a-button type="text" @click="router.push('/login')">Back to Login</a-button>
      </div>
    </a-form>
  </AuthScaffold>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";

import { forgotPassword } from "@/pages/auth/api";
import { getMockCode } from "@/pages/auth/mock";
import AuthScaffold from "@/pages/auth/components/AuthScaffold.vue";

const router = useRouter();
const formRef = ref();
const submitting = ref(false);
const form = reactive({ account: "", code: "", password: "" });

async function submit() {
  try {
    const errors = await formRef.value?.validate();
    if (errors) return;
    submitting.value = true;
    await forgotPassword(form.account, form.code, form.password);
    Message.success("Password reset success, please login again");
    await router.push("/login");
  } catch (error) {
    const text = error instanceof Error ? error.message : "Reset failed";
    Message.error(text);
  } finally {
    submitting.value = false;
  }
}
</script>
