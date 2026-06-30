<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  deleteKnowledgeDocument,
  fetchKnowledge,
  type KnowledgeDocument,
  type KnowledgeStats
} from "../api/client";
import KnowledgeDetail from "./KnowledgeDetail.vue";

const props = defineProps<{ refreshKey: number }>();
const emit = defineEmits<{ deleted: [] }>();

const documents = ref<KnowledgeDocument[]>([]);
const stats = ref<KnowledgeStats | null>(null);
const loading = ref(false);
const error = ref("");
const searchQuery = ref("");
const appliedQuery = ref("");
const matchedChunkCount = ref(0);
const selectedDocumentId = ref("");
let searchTimer: ReturnType<typeof setTimeout> | undefined;

async function load(query = appliedQuery.value) {
  loading.value = true;
  error.value = "";
  try {
    const result = await fetchKnowledge(query);
    documents.value = result.documents;
    stats.value = result.stats;
    appliedQuery.value = result.search.query;
    matchedChunkCount.value = result.search.chunkCount;
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  } finally {
    loading.value = false;
  }
}

function scheduleSearch() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => void load(searchQuery.value), 300);
}

function clearSearch() {
  searchQuery.value = "";
  if (searchTimer) clearTimeout(searchTimer);
  void load("");
}

async function remove(documentId: string) {
  error.value = "";
  try {
    await deleteKnowledgeDocument(documentId);
    emit("deleted");
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  }
}

function openDetail(documentId: string) {
  selectedDocumentId.value = documentId;
}

function closeDetail() {
  selectedDocumentId.value = "";
}

onMounted(() => load());
onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
watch(searchQuery, scheduleSearch);
watch(() => props.refreshKey, () => load());
</script>

<template>
  <section class="card">
    <div class="card-header">
      <h2>知识库列表</h2>
      <button class="ghost-btn" type="button" @click="() => load()">刷新</button>
    </div>

    <div class="knowledge-search">
      <input
        v-model="searchQuery"
        type="search"
        placeholder="搜索文件名、类型或切片内容"
        aria-label="搜索知识库"
      />
      <button v-if="searchQuery" class="ghost-btn" type="button" @click="clearSearch">清空</button>
    </div>
    <p v-if="appliedQuery && !loading" class="muted search-summary">
      “{{ appliedQuery }}”命中 {{ documents.length }} 个文档、{{ matchedChunkCount }} 个切片
    </p>

    <div v-if="stats" class="stats-grid">
      <div><strong>{{ stats.documentCount }}</strong><span>文档</span></div>
      <div><strong>{{ stats.chunkCount }}</strong><span>切片</span></div>
      <div><strong>{{ stats.vectorDim }}</strong><span>维度</span></div>
    </div>

    <p v-if="stats" class="muted provider-line">
      当前检索使用：{{ stats.embeddingProvider }}；详情页可查看并编辑每个切片。
    </p>
    <p v-if="loading" class="muted">加载中...</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="!documents.length && !loading" class="empty">
      {{ appliedQuery ? "没有找到匹配的知识内容。" : "暂无知识库文档。先上传一个产品说明、退款规则或 FAQ。" }}
    </div>

    <article v-for="doc in documents" :key="doc.id" class="doc-item">
      <div class="doc-row">
        <div class="doc-main">
          <h3>{{ doc.name }}</h3>
          <p>{{ doc.type }} / {{ doc.chunkCount }} 个切片 / {{ new Date(doc.createdAt).toLocaleString() }}</p>
        </div>
        <div class="doc-actions">
          <button class="ghost-btn" type="button" @click="openDetail(doc.id)">查看详情</button>
          <button class="danger-btn" type="button" @click="remove(doc.id)">删除</button>
        </div>
      </div>
    </article>
  </section>

  <KnowledgeDetail
    v-if="selectedDocumentId"
    :document-id="selectedDocumentId"
    :stats="stats"
    @close="closeDetail"
    @updated="load()"
  />
</template>
