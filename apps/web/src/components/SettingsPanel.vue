<script setup lang="ts">
import { onMounted, ref } from "vue";
import { deleteReplyScript, fetchAdminOverview, fetchReplyScripts, saveReplyScript, type ReplyScript } from "../api/client";

const props = defineProps<{ token: string }>();
const overview = ref<Awaited<ReturnType<typeof fetchAdminOverview>> | null>(null);
const scripts = ref<ReplyScript[]>([]);
const title = ref(""); const content = ref(""); const category = ref("通用"); const error = ref("");

async function load() {
  try { [overview.value, scripts.value] = await Promise.all([fetchAdminOverview(props.token), fetchReplyScripts(props.token).then((r) => r.scripts)]); }
  catch (err) { error.value = err instanceof Error ? err.message : String(err); }
}
async function addScript() {
  if (!title.value.trim() || !content.value.trim()) return;
  await saveReplyScript(props.token, { title: title.value, content: content.value, category: category.value });
  title.value = ""; content.value = ""; await load();
}
async function removeScript(id: string) { await deleteReplyScript(props.token, id); await load(); }
onMounted(load);
</script>

<template>
  <section class="settings-grid">
    <section class="settings-section">
      <h2>RAG 运行统计</h2>
      <div v-if="overview" class="metric-grid">
        <div><strong>{{ overview.rag.total }}</strong><span>问答数</span></div>
        <div><strong>{{ Math.round(overview.rag.hitRate * 100) }}%</strong><span>命中率</span></div>
        <div><strong>{{ overview.rag.misses }}</strong><span>未命中</span></div>
        <div><strong>{{ overview.rag.handoffs }}</strong><span>转人工</span></div>
      </div>
      <h3>渠道状态</h3>
      <div v-if="overview" class="channel-status-list">
        <div v-for="(status, name) in overview.channels" :key="name"><span>{{ name }}</span><strong :class="status.configured ? 'status-ok' : 'status-warn'">{{ status.configured ? "已配置" : "待配置" }}</strong></div>
      </div>
    </section>

    <section class="settings-section">
      <h2>客服话术</h2>
      <div class="script-form">
        <input v-model="title" placeholder="话术名称" />
        <input v-model="category" placeholder="分类" />
        <textarea v-model="content" rows="4" placeholder="话术内容" />
        <button class="primary-btn" @click="addScript">新增话术</button>
      </div>
      <article v-for="script in scripts" :key="script.id" class="script-row">
        <div><strong>{{ script.title }}</strong><small>{{ script.category }}</small><p>{{ script.content }}</p></div>
        <button class="danger-btn" @click="removeScript(script.id)">删除</button>
      </article>
    </section>
    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>
