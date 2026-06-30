<script setup lang="ts">
import { onMounted, ref } from "vue";
import { fetchAdminOverview } from "./api/client";
import AdminLogin from "./components/AdminLogin.vue";
import ChatWindow from "./components/ChatWindow.vue";
import KnowledgeList from "./components/KnowledgeList.vue";
import KnowledgeUpload from "./components/KnowledgeUpload.vue";
import ServiceDesk from "./components/ServiceDesk.vue";
import SettingsPanel from "./components/SettingsPanel.vue";
import WebChatWidget from "./components/WebChatWidget.vue";

type ViewName = "knowledge" | "conversations" | "settings";
const token = ref(localStorage.getItem("admin_token") ?? "");
const checking = ref(Boolean(token.value));
const activeView = ref<ViewName>("knowledge");
const refreshKey = ref(0);

function loggedIn(value: string) { token.value = value; localStorage.setItem("admin_token", value); }
function logout() { token.value = ""; localStorage.removeItem("admin_token"); }
function refreshKnowledge() { refreshKey.value += 1; }

onMounted(async () => {
  if (!token.value) return;
  try { await fetchAdminOverview(token.value); }
  catch { logout(); }
  finally { checking.value = false; }
});
</script>

<template>
  <div v-if="checking" class="app-loading">正在检查登录状态...</div>
  <AdminLogin v-else-if="!token" @logged-in="loggedIn" />
  <template v-else>
    <header class="admin-topbar">
      <div><strong>AI 客服工作台</strong><span>RAG · 多渠道 · 人工协同</span></div>
      <nav aria-label="后台功能">
        <button :class="{ active: activeView === 'knowledge' }" @click="activeView = 'knowledge'">知识库与调试</button>
        <button :class="{ active: activeView === 'conversations' }" @click="activeView = 'conversations'">会话工作台</button>
        <button :class="{ active: activeView === 'settings' }" @click="activeView = 'settings'">统计与配置</button>
      </nav>
      <button class="topbar-logout" @click="logout">退出</button>
    </header>

    <main v-if="activeView === 'knowledge'" class="app-shell admin-content">
      <section class="layout-grid">
        <div class="left-panel">
          <KnowledgeUpload @uploaded="refreshKnowledge" />
          <KnowledgeList :refresh-key="refreshKey" @deleted="refreshKnowledge" />
        </div>
        <ChatWindow />
      </section>
    </main>
    <main v-else-if="activeView === 'conversations'" class="admin-content wide-content"><ServiceDesk :token="token" /></main>
    <main v-else class="admin-content"><SettingsPanel :token="token" /></main>
  </template>
  <WebChatWidget />
</template>
