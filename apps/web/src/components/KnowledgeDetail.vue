<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  fetchKnowledgeDocument,
  updateKnowledgeChunk,
  type KnowledgeChunk,
  type KnowledgeDocument,
  type KnowledgeStats
} from "../api/client";

const props = defineProps<{ documentId: string; stats: KnowledgeStats | null }>();
const emit = defineEmits<{ close: []; updated: [] }>();

const document = ref<KnowledgeDocument | null>(null);
const chunks = ref<KnowledgeChunk[]>([]);
const loading = ref(true);
const error = ref("");
const editingChunkId = ref("");
const editContent = ref("");
const saving = ref(false);
const expandedVectorIds = ref(new Set<string>());

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const result = await fetchKnowledgeDocument(props.documentId);
    document.value = result.document;
    chunks.value = result.chunks;
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  } finally {
    loading.value = false;
  }
}

function beginEdit(chunk: KnowledgeChunk) {
  editingChunkId.value = chunk.id;
  editContent.value = chunk.content;
}

function cancelEdit() {
  editingChunkId.value = "";
  editContent.value = "";
}

async function saveEdit(chunkId: string) {
  const content = editContent.value.trim();
  if (!content) {
    error.value = "切片内容不能为空。";
    return;
  }

  saving.value = true;
  error.value = "";
  try {
    const result = await updateKnowledgeChunk(chunkId, content);
    const index = chunks.value.findIndex((chunk) => chunk.id === chunkId);
    if (index >= 0) chunks.value[index] = result.chunk;
    cancelEdit();
    emit("updated");
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  } finally {
    saving.value = false;
  }
}

function vectorKey(chunkId: string, kind: "api" | "local") {
  return `${chunkId}:${kind}`;
}

function toggleVector(chunkId: string, kind: "api" | "local") {
  const key = vectorKey(chunkId, kind);
  const next = new Set(expandedVectorIds.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  expandedVectorIds.value = next;
}

function isVectorExpanded(chunkId: string, kind: "api" | "local") {
  return expandedVectorIds.value.has(vectorKey(chunkId, kind));
}

function previewVector(vector: number[], count = 24) {
  return vector.slice(0, count).map((value) => Number(value.toFixed(6)));
}

function fullVectorText(vector: number[]) {
  return JSON.stringify(vector.map((value) => Number(value.toFixed(8))), null, 2);
}

function nonZeroCount(vector: number[]) {
  return vector.filter((value) => value !== 0).length;
}

function providerLabel() {
  const provider = props.stats?.embeddingProvider ?? "api";
  return provider === "local-hash" ? "当前检索向量 local-hash" : `API 向量 ${provider}`;
}

onMounted(load);
</script>

<template>
  <div class="knowledge-detail-page" role="dialog" aria-modal="true" aria-label="知识库文档详情">
    <header class="detail-header">
      <div>
        <button class="ghost-btn detail-back" type="button" @click="emit('close')">返回知识库</button>
        <h2>{{ document?.name ?? "文档详情" }}</h2>
        <p v-if="document" class="muted">
          {{ document.type }} / {{ document.chunkCount }} 个切片 / {{ new Date(document.createdAt).toLocaleString() }}
        </p>
      </div>
      <div class="detail-header-meta">
        <strong>{{ chunks.length }}</strong>
        <span>知识切片</span>
      </div>
    </header>

    <main class="detail-content">
      <p v-if="loading" class="muted">正在加载文档详情...</p>
      <p v-if="error" class="error">{{ error }}</p>

      <article v-for="chunk in chunks" :key="chunk.id" class="detail-chunk-card">
        <div class="chunk-title">
          <strong>切片 #{{ chunk.chunkIndex + 1 }}</strong>
          <div class="chunk-actions">
            <span>{{ chunk.content.length }} 字 / {{ chunk.vector.length }} 维</span>
            <button
              v-if="editingChunkId !== chunk.id"
              class="ghost-btn"
              type="button"
              @click="beginEdit(chunk)"
            >编辑切片</button>
          </div>
        </div>

        <div v-if="editingChunkId === chunk.id" class="chunk-editor">
          <textarea v-model="editContent" rows="8" aria-label="编辑切片内容" />
          <div class="editor-actions">
            <button class="ghost-btn" type="button" :disabled="saving" @click="cancelEdit">取消</button>
            <button class="primary-btn compact-btn" type="button" :disabled="saving" @click="saveEdit(chunk.id)">
              {{ saving ? "重新生成向量..." : "保存并重新向量化" }}
            </button>
          </div>
        </div>
        <p v-else class="detail-chunk-content">{{ chunk.content }}</p>

        <div class="vector-compare-grid">
          <section class="vector-panel">
            <div class="vector-panel-title">
              <strong>{{ providerLabel() }}</strong>
              <span>非零值 {{ nonZeroCount(chunk.vector) }}</span>
            </div>
            <div class="vector-preview">
              <span v-for="(value, index) in previewVector(chunk.vector)" :key="index">{{ value }}</span>
              <em v-if="chunk.vector.length > 24">... 共 {{ chunk.vector.length }} 维</em>
            </div>
            <button class="ghost-btn vector-toggle" type="button" @click="toggleVector(chunk.id, 'api')">
              {{ isVectorExpanded(chunk.id, 'api') ? "收起完整向量" : "查看完整向量 JSON" }}
            </button>
            <pre v-if="isVectorExpanded(chunk.id, 'api')" class="vector-json">{{ fullVectorText(chunk.vector) }}</pre>
          </section>

          <section class="vector-panel local-vector-panel">
            <div class="vector-panel-title">
              <strong>本地模拟向量 local-hash</strong>
              <span>非零值 {{ nonZeroCount(chunk.localHashVector) }}</span>
            </div>
            <div class="vector-preview local-vector-preview">
              <span v-for="(value, index) in previewVector(chunk.localHashVector)" :key="index">{{ value }}</span>
              <em v-if="chunk.localHashVector.length > 24">... 共 {{ chunk.localHashVector.length }} 维</em>
            </div>
            <button class="ghost-btn vector-toggle" type="button" @click="toggleVector(chunk.id, 'local')">
              {{ isVectorExpanded(chunk.id, 'local') ? "收起完整向量" : "查看完整向量 JSON" }}
            </button>
            <pre v-if="isVectorExpanded(chunk.id, 'local')" class="vector-json">{{ fullVectorText(chunk.localHashVector) }}</pre>
          </section>
        </div>
      </article>
    </main>
  </div>
</template>
