<script setup lang="ts">
import { ref } from "vue";
import {
  uploadKnowledgeFiles,
  type UploadedKnowledgeDocument
} from "../api/client";

const emit = defineEmits<{ uploaded: [] }>();

const selectedFiles = ref<File[]>([]);
const inputKey = ref(0);
const loading = ref(false);
const message = ref("");
const error = ref("");
const failedFiles = ref<Array<{ name: string; error: string }>>([]);
const uploadPreview = ref<UploadedKnowledgeDocument[]>([]);

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  selectedFiles.value = Array.from(input.files ?? []).slice(0, 10);
  message.value = "";
  error.value = "";
  failedFiles.value = [];
}

function removeSelectedFile(index: number) {
  selectedFiles.value = selectedFiles.value.filter((_, fileIndex) => fileIndex !== index);
}

async function submit() {
  if (!selectedFiles.value.length) {
    error.value = "请先选择至少一个知识库文件。";
    return;
  }

  loading.value = true;
  message.value = "";
  error.value = "";
  failedFiles.value = [];

  try {
    const result = await uploadKnowledgeFiles(selectedFiles.value);
    message.value = result.message;
    uploadPreview.value = result.uploaded;
    failedFiles.value = result.failed;
    selectedFiles.value = [];
    inputKey.value += 1;
    emit("uploaded");
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  } finally {
    loading.value = false;
  }
}

function previewVector(vector: number[]) {
  return vector.slice(0, 8).map((value) => Number(value.toFixed(5))).join(", ");
}
</script>

<template>
  <section class="card">
    <h2>上传知识库</h2>
    <p class="muted">
      支持 txt、md、json、csv、pdf、docx、xlsx；单次最多选择 10 个文件。
    </p>

    <label class="file-box">
      <input
        :key="inputKey"
        type="file"
        multiple
        accept=".txt,.md,.json,.csv,.pdf,.docx,.xlsx"
        @change="onFileChange"
      />
      <span>{{ selectedFiles.length ? `已选择 ${selectedFiles.length} 个文件` : "选择知识库文件" }}</span>
    </label>

    <div v-if="selectedFiles.length" class="selected-file-list">
      <div v-for="(file, index) in selectedFiles" :key="`${file.name}-${file.size}`" class="selected-file-row">
        <span>{{ file.name }}</span>
        <button type="button" aria-label="移除文件" title="移除文件" @click="removeSelectedFile(index)">×</button>
      </div>
    </div>

    <button class="primary-btn" :disabled="loading" @click="submit">
      {{ loading ? "解析并生成向量中..." : "批量上传并生成向量" }}
    </button>

    <p v-if="message" class="success">{{ message }}</p>
    <p v-if="error" class="error">{{ error }}</p>
    <div v-if="failedFiles.length" class="upload-failures">
      <p v-for="item in failedFiles" :key="item.name"><strong>{{ item.name }}</strong>：{{ item.error }}</p>
    </div>

    <section v-if="uploadPreview.length" class="upload-preview">
      <div class="preview-heading">
        <h3>本次切片预览</h3>
        <span>{{ uploadPreview.length }} 个文档</span>
      </div>
      <article v-for="item in uploadPreview" :key="item.document.id" class="preview-document">
        <strong>{{ item.document.name }}</strong>
        <span>{{ item.document.chunkCount }} 个切片</span>
        <div v-for="chunk in item.chunks.slice(0, 3)" :key="chunk.id" class="preview-chunk">
          <small>切片 #{{ chunk.chunkIndex + 1 }}</small>
          <p>{{ chunk.content }}</p>
          <code>[{{ previewVector(chunk.vector) }}{{ chunk.vector.length > 8 ? ", ..." : "" }}]</code>
        </div>
        <p v-if="item.chunks.length > 3" class="muted preview-more">
          其余 {{ item.chunks.length - 3 }} 个切片可在文档详情中查看。
        </p>
      </article>
    </section>
  </section>
</template>
