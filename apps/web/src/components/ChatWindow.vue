<script setup lang="ts">
/**
 * 客服聊天窗口组件。
 * 使用 SSE 流式接收回复，展示消息气泡与检索引用。
 */
import { nextTick, ref } from "vue";
import { streamChatMessage, type ChatReference } from "../api/client";

/** 单条聊天记录 */
interface ChatItem {
  role: "user" | "assistant";
  content: string;
  references?: ChatReference[]; // 该条 assistant 回复的检索引用
  streaming?: boolean; // 是否正在流式输出
  handoffRequired?: boolean;
}

const input = ref("退款规则是什么？"); // 输入框默认示例问题
const loading = ref(false); // 是否正在等待/接收回复
const error = ref(""); // 错误信息
const chatListRef = ref<HTMLElement | null>(null); // 消息列表 DOM，用于滚动到底部
const conversationId = ref("");
const messages = ref<ChatItem[]>([
  {
    role: "assistant",
    content: "你好，我是 AI 客服助手。请先上传知识库，然后问我相关问题。"
  }
]);

/** 等待 DOM 更新后将消息列表滚到底部 */
async function scrollToBottom() {
  await nextTick();
  if (chatListRef.value) {
    chatListRef.value.scrollTop = chatListRef.value.scrollHeight;
  }
}

/** 发送用户消息并流式接收 AI 回复 */
async function send() {
  const text = input.value.trim();
  if (!text || loading.value) return; // 空内容或进行中则忽略

  messages.value.push({ role: "user", content: text }); // 追加用户消息
  const assistantIndex = messages.value.length; // 记录 assistant 占位下标
  messages.value.push({
    role: "assistant",
    content: "",
    references: [],
    streaming: true // 标记流式进行中
  });

  input.value = ""; // 清空输入框
  loading.value = true;
  error.value = "";
  await scrollToBottom();

  try {
    await streamChatMessage({
      message: text,
      topK: 5,
      conversationId: conversationId.value || undefined,
      onMeta(meta) {
        conversationId.value = meta.conversationId;
        messages.value[assistantIndex].handoffRequired = meta.handoffRequired;
      },
      onReferences(references) {
        messages.value[assistantIndex].references = references; // SSE references 事件
      },
      onDelta(delta) {
        messages.value[assistantIndex].content += delta; // 逐块追加回复文本
        void scrollToBottom();
      }
    });
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
    if (!messages.value[assistantIndex].content) {
      messages.value[assistantIndex].content = "流式回复失败，请检查后端日志或 API Key 配置。";
    }
  } finally {
    messages.value[assistantIndex].streaming = false; // 结束流式光标
    loading.value = false;
    await scrollToBottom();
  }
}
</script>

<template>
  <section class="card chat-card">
    <h2>客服聊天测试</h2>
    <p class="muted">
      提问时会先走知识库向量检索，再把 topK 片段交给模型。回答会通过流式输出逐步显示。
    </p>

    <!-- 消息列表，ref 用于 scrollToBottom -->
    <div ref="chatListRef" class="chat-list">
      <article v-for="(item, index) in messages" :key="index" :class="['bubble', item.role]">
        <!-- pre 保留换行；streaming 时显示闪烁光标 -->
        <pre>{{ item.content }}<span v-if="item.streaming" class="stream-cursor">|</span></pre>
        <p v-if="item.handoffRequired" class="handoff-badge">已进入人工处理队列</p>

        <!-- 可折叠的检索引用详情 -->
        <details v-if="item.references?.length" class="references">
          <summary>查看检索引用 {{ item.references.length }} 条</summary>
          <div v-for="(refItem, refIndex) in item.references" :key="refIndex" class="reference-item">
            <strong>{{ refIndex + 1 }}. {{ refItem.sourceName }}</strong>
            <span>相似度：{{ refItem.score }}</span>
            <p>{{ refItem.content }}</p>
          </div>
        </details>
      </article>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <!-- 输入区：Ctrl+Enter 快捷发送 -->
    <div class="chat-input-row">
      <textarea
        v-model="input"
        rows="3"
        placeholder="输入客户问题，例如：退款规则是什么？"
        @keydown.ctrl.enter.prevent="send"
      />
      <button class="primary-btn" :disabled="loading" @click="send">
        {{ loading ? "回复中..." : "发送" }}
      </button>
    </div>
  </section>
</template>
