<template>
  <AuthScaffold title="Email Register" desc="Account will be stored in local mock data">
    <a-form ref="formRef" :model="form" layout="vertical">
      <a-form-item field="email" label="Email" :rules="[{ required: true, type: 'email' }]">
        <a-input v-model="form.email" />
      </a-form-item>
      <a-form-item field="password" label="Password" :rules="[{ required: true }]">
        <a-input-password v-model="form.password" />
      </a-form-item>
      <div class="flex gap-2">
        <a-button type="primary" :loading="submitting" @click="submit">Register</a-button>
        <a-button type="text" @click="router.push('/login')">Back to Login</a-button>
      </div>
    </a-form>
  </AuthScaffold>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";

import { registerAccount } from "@/pages/auth/api";
import AuthScaffold from "@/pages/auth/components/AuthScaffold.vue";

const router = useRouter();
const formRef = ref();
const submitting = ref(false);
const form = reactive({ email: "", password: "" });

async function submit() {
  try {
    const errors = await formRef.value?.validate();
    if (errors) return;
    submitting.value = true;
    await registerAccount("email", form.email, form.password);
    Message.success("Register success, please login");
    await router.push("/login");
  } catch (error) {
    const text = error instanceof Error ? error.message : "Register failed";
    Message.error(text);
  } finally {
    submitting.value = false;
  }
}
</script>
