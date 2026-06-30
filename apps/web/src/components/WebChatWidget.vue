<script setup lang="ts">
import { ref } from "vue";
import { sendChannelMessage, submitSatisfaction } from "../api/client";

const open = ref(false); const input = ref(""); const loading = ref(false); const conversationId = ref(""); const rated = ref(false);
const messages = ref<Array<{ role: "user" | "assistant"; content: string; handoff?: boolean }>>([{ role: "assistant", content: "您好，请问有什么可以帮您？" }]);

async function send() {
  const text = input.value.trim(); if (!text || loading.value) return;
  messages.value.push({ role: "user", content: text }); input.value = ""; loading.value = true; rated.value = false;
  try {
    const result = await sendChannelMessage({ message: text, conversationId: conversationId.value || undefined, externalUserId: "web-widget-demo" });
    conversationId.value = result.conversationId;
    messages.value.push({ role: "assistant", content: result.answer, handoff: result.handoffRequired });
  } finally { loading.value = false; }
}
async function rate(value: number) { if (!conversationId.value) return; await submitSatisfaction(conversationId.value, value); rated.value = true; }
</script>

<template>
  <button class="widget-launcher" aria-label="打开网页客服" title="网页客服" @click="open = !open">客服</button>
  <section v-if="open" class="widget-panel" aria-label="网页客服浮窗">
    <header><strong>在线客服</strong><button aria-label="关闭" @click="open = false">×</button></header>
    <div class="widget-messages">
      <article v-for="(message, index) in messages" :key="index" :class="message.role">
        <p>{{ message.content }}</p><small v-if="message.handoff">已转人工队列</small>
      </article>
    </div>
    <div v-if="conversationId && !rated" class="rating-row"><span>本次服务：</span><button v-for="value in 5" :key="value" @click="rate(value)">{{ value }}</button></div>
    <form class="widget-input" @submit.prevent="send"><input v-model="input" placeholder="请输入问题" /><button :disabled="loading">发送</button></form>
  </section>
</template>
