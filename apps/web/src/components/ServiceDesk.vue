<script setup lang="ts">
import { onMounted, ref } from "vue";
import { fetchConversations, updateConversationCustomer, updateConversationHandoff, type Conversation, type CustomerProfile } from "../api/client";

const props = defineProps<{ token: string }>();
const conversations = ref<Conversation[]>([]);
const selectedId = ref("");
const customer = ref<CustomerProfile>({});
const loading = ref(false);
const error = ref("");

function selected() { return conversations.value.find((item) => item.id === selectedId.value); }

async function load() {
  loading.value = true; error.value = "";
  try {
    conversations.value = (await fetchConversations(props.token)).conversations;
    if (!selectedId.value && conversations.value.length) selectConversation(conversations.value[0]);
  } catch (err) { error.value = err instanceof Error ? err.message : String(err); }
  finally { loading.value = false; }
}

function selectConversation(item: Conversation) {
  selectedId.value = item.id;
  customer.value = { ...item.customer, tags: [...(item.customer.tags ?? [])] };
}

async function saveCustomer() {
  const item = selected(); if (!item) return;
  const result = await updateConversationCustomer(props.token, item.id, customer.value);
  Object.assign(item, result.conversation);
}

async function setStatus(status: Conversation["status"]) {
  const item = selected(); if (!item) return;
  const result = await updateConversationHandoff(props.token, item.id, status);
  Object.assign(item, result.conversation);
}

onMounted(load);
</script>

<template>
  <section class="desk-layout">
    <aside class="desk-list">
      <div class="section-toolbar"><h2>会话</h2><button class="ghost-btn" @click="load">刷新</button></div>
      <p v-if="loading" class="muted">加载中...</p>
      <button v-for="item in conversations" :key="item.id" :class="['conversation-row', { active: item.id === selectedId }]" @click="selectConversation(item)">
        <span><strong>{{ item.customer.name || item.externalUserId }}</strong><small>{{ item.channel }} · {{ item.status }}</small></span>
        <time>{{ new Date(item.updatedAt).toLocaleTimeString() }}</time>
      </button>
      <div v-if="!conversations.length && !loading" class="empty">暂无会话。可通过右下角网页客服浮窗创建测试会话。</div>
    </aside>

    <main class="desk-chat">
      <template v-if="selected()">
        <div class="section-toolbar">
          <div><h2>{{ selected()?.customer.name || selected()?.externalUserId }}</h2><p class="muted">{{ selected()?.channel }} · {{ selected()?.status }}</p></div>
          <div class="status-actions">
            <button class="ghost-btn" @click="setStatus('ai')">AI 接待</button>
            <button class="warning-btn" @click="setStatus('human')">转人工</button>
            <button class="ghost-btn" @click="setStatus('closed')">结束</button>
          </div>
        </div>
        <div class="desk-messages">
          <article v-for="message in selected()?.messages" :key="message.id" :class="['desk-message', message.role]">
            <small>{{ message.role }} · {{ new Date(message.createdAt).toLocaleString() }}</small>
            <p>{{ message.content }}</p>
          </article>
        </div>
      </template>
      <div v-else class="empty">选择左侧会话查看消息。</div>
    </main>

    <aside class="customer-sidebar">
      <h2>客户信息</h2>
      <template v-if="selected()">
        <label>姓名<input v-model="customer.name" /></label>
        <label>电话<input v-model="customer.phone" /></label>
        <label>邮箱<input v-model="customer.email" /></label>
        <label>标签<input :value="customer.tags?.join(', ')" @input="customer.tags = ($event.target as HTMLInputElement).value.split(',').map(v => v.trim()).filter(Boolean)" /></label>
        <label>备注<textarea v-model="customer.notes" rows="5" /></label>
        <button class="primary-btn" @click="saveCustomer">保存客户信息</button>
        <div v-if="selected()?.satisfaction" class="satisfaction-result">
          <strong>满意度：{{ selected()?.satisfaction?.rating }} / 5</strong>
          <p>{{ selected()?.satisfaction?.comment || "无评价内容" }}</p>
        </div>
      </template>
    </aside>
    <p v-if="error" class="error desk-error">{{ error }}</p>
  </section>
</template>
