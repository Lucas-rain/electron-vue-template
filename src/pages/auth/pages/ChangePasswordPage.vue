<template>
  <div class="flex flex-col gap-4 max-w-lg">
    <h4 class="text-base font-semibold">Change Password</h4>
    <a-form ref="formRef" :model="form" layout="vertical">
      <a-form-item field="oldPassword" label="Old Password" :rules="[{ required: true }]">
        <a-input-password v-model="form.oldPassword" />
      </a-form-item>
      <a-form-item field="newPassword" label="New Password" :rules="[{ required: true }]">
        <a-input-password v-model="form.newPassword" />
      </a-form-item>
      <a-button type="primary" @click="submit">Save</a-button>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { Message } from "@arco-design/web-vue";

import { changePassword } from "@/pages/auth/api";
import { useAuthStore } from "@/pages/auth/store";

const authStore = useAuthStore();
const formRef = ref();
const form = reactive({ oldPassword: "", newPassword: "" });

async function submit() {
  const errors = await formRef.value?.validate();
  if (errors) return;
  if (!authStore.user) return;
  await changePassword(authStore.user.userID, form.oldPassword, form.newPassword);
  formRef.value?.resetFields();
  Message.success("Password changed");
}
</script>
