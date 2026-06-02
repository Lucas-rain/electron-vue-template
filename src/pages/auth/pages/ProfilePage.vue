<template>
  <div class="flex flex-col gap-4 max-w-lg">
    <h4 class="text-base font-semibold">Profile</h4>
    <a-form ref="formRef" :model="form" layout="vertical">
      <a-form-item label="User ID">
        <a-input :model-value="authStore.user?.userID" disabled />
      </a-form-item>
      <a-form-item field="nickname" label="Nickname" :rules="[{ required: true }]">
        <a-input v-model="form.nickname" />
      </a-form-item>
      <a-button type="primary" @click="submit">Save</a-button>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { Message } from "@arco-design/web-vue";

import { updateProfile } from "@/pages/auth/api";
import { useAuthStore } from "@/pages/auth/store";

const authStore = useAuthStore();
const formRef = ref();
const form = reactive({ nickname: "" });

onMounted(() => {
  form.nickname = authStore.user?.nickname ?? "";
});

async function submit() {
  const errors = await formRef.value?.validate();
  if (errors) return;
  if (!authStore.user) return;
  const next = await updateProfile(authStore.user.userID, form.nickname);
  await authStore.updateUser(next);
  Message.success("Saved");
}
</script>
