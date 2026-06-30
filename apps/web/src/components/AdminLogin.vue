<script setup lang="ts">
import { ref } from "vue";
import { loginAdmin } from "../api/client";

const emit = defineEmits<{ loggedIn: [token: string] }>();
const username = ref("admin");
const password = ref("admin123");
const loading = ref(false);
const error = ref("");

async function submit() {
  loading.value = true; error.value = "";
  try { const result = await loginAdmin(username.value, password.value); emit("loggedIn", result.token); }
  catch (err) { error.value = err instanceof Error ? err.message : String(err); }
  finally { loading.value = false; }
}
</script>

<template>
  <main class="login-page">
    <form class="login-panel" @submit.prevent="submit">
      <p class="eyebrow dark-eyebrow">AI Customer Service</p>
      <h1>客服管理后台</h1>
      <label>用户名<input v-model="username" autocomplete="username" /></label>
      <label>密码<input v-model="password" type="password" autocomplete="current-password" /></label>
      <button class="primary-btn" :disabled="loading">{{ loading ? "登录中..." : "登录" }}</button>
      <p v-if="error" class="error">{{ error }}</p>
      <p class="muted login-hint">开发环境默认账号：admin / admin123</p>
    </form>
  </main>
</template>
