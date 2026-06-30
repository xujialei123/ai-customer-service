import { onMounted, ref } from "vue";
import { fetchKnowledgeDocument, updateKnowledgeChunk } from "../api/client";
const props = defineProps();
const emit = defineEmits();
const document = ref(null);
const chunks = ref([]);
const loading = ref(true);
const error = ref("");
const editingChunkId = ref("");
const editContent = ref("");
const saving = ref(false);
const expandedVectorIds = ref(new Set());
async function load() {
    loading.value = true;
    error.value = "";
    try {
        const result = await fetchKnowledgeDocument(props.documentId);
        document.value = result.document;
        chunks.value = result.chunks;
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
    finally {
        loading.value = false;
    }
}
function beginEdit(chunk) {
    editingChunkId.value = chunk.id;
    editContent.value = chunk.content;
}
function cancelEdit() {
    editingChunkId.value = "";
    editContent.value = "";
}
async function saveEdit(chunkId) {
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
        if (index >= 0)
            chunks.value[index] = result.chunk;
        cancelEdit();
        emit("updated");
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
    finally {
        saving.value = false;
    }
}
function vectorKey(chunkId, kind) {
    return `${chunkId}:${kind}`;
}
function toggleVector(chunkId, kind) {
    const key = vectorKey(chunkId, kind);
    const next = new Set(expandedVectorIds.value);
    if (next.has(key))
        next.delete(key);
    else
        next.add(key);
    expandedVectorIds.value = next;
}
function isVectorExpanded(chunkId, kind) {
    return expandedVectorIds.value.has(vectorKey(chunkId, kind));
}
function previewVector(vector, count = 24) {
    return vector.slice(0, count).map((value) => Number(value.toFixed(6)));
}
function fullVectorText(vector) {
    return JSON.stringify(vector.map((value) => Number(value.toFixed(8))), null, 2);
}
function nonZeroCount(vector) {
    return vector.filter((value) => value !== 0).length;
}
function providerLabel() {
    const provider = props.stats?.embeddingProvider ?? "api";
    return provider === "local-hash" ? "当前检索向量 local-hash" : `API 向量 ${provider}`;
}
onMounted(load);
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "knowledge-detail-page" },
    role: "dialog",
    'aria-modal': "true",
    'aria-label': "知识库文档详情",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({
    ...{ class: "detail-header" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.emit('close');
        } },
    ...{ class: "ghost-btn detail-back" },
    type: "button",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
(__VLS_ctx.document?.name ?? "文档详情");
if (__VLS_ctx.document) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "muted" },
    });
    (__VLS_ctx.document.type);
    (__VLS_ctx.document.chunkCount);
    (new Date(__VLS_ctx.document.createdAt).toLocaleString());
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "detail-header-meta" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.chunks.length);
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "detail-content" },
});
if (__VLS_ctx.loading) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "muted" },
    });
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
    });
    (__VLS_ctx.error);
}
for (const [chunk] of __VLS_getVForSourceType((__VLS_ctx.chunks))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
        key: (chunk.id),
        ...{ class: "detail-chunk-card" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "chunk-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (chunk.chunkIndex + 1);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "chunk-actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (chunk.content.length);
    (chunk.vector.length);
    if (__VLS_ctx.editingChunkId !== chunk.id) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.editingChunkId !== chunk.id))
                        return;
                    __VLS_ctx.beginEdit(chunk);
                } },
            ...{ class: "ghost-btn" },
            type: "button",
        });
    }
    if (__VLS_ctx.editingChunkId === chunk.id) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "chunk-editor" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.textarea)({
            value: (__VLS_ctx.editContent),
            rows: "8",
            'aria-label': "编辑切片内容",
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "editor-actions" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (__VLS_ctx.cancelEdit) },
            ...{ class: "ghost-btn" },
            type: "button",
            disabled: (__VLS_ctx.saving),
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.editingChunkId === chunk.id))
                        return;
                    __VLS_ctx.saveEdit(chunk.id);
                } },
            ...{ class: "primary-btn compact-btn" },
            type: "button",
            disabled: (__VLS_ctx.saving),
        });
        (__VLS_ctx.saving ? "重新生成向量..." : "保存并重新向量化");
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "detail-chunk-content" },
        });
        (chunk.content);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "vector-compare-grid" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
        ...{ class: "vector-panel" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "vector-panel-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (__VLS_ctx.providerLabel());
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.nonZeroCount(chunk.vector));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "vector-preview" },
    });
    for (const [value, index] of __VLS_getVForSourceType((__VLS_ctx.previewVector(chunk.vector)))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            key: (index),
        });
        (value);
    }
    if (chunk.vector.length > 24) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.em, __VLS_intrinsicElements.em)({});
        (chunk.vector.length);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.toggleVector(chunk.id, 'api');
            } },
        ...{ class: "ghost-btn vector-toggle" },
        type: "button",
    });
    (__VLS_ctx.isVectorExpanded(chunk.id, 'api') ? "收起完整向量" : "查看完整向量 JSON");
    if (__VLS_ctx.isVectorExpanded(chunk.id, 'api')) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.pre, __VLS_intrinsicElements.pre)({
            ...{ class: "vector-json" },
        });
        (__VLS_ctx.fullVectorText(chunk.vector));
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
        ...{ class: "vector-panel local-vector-panel" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "vector-panel-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.nonZeroCount(chunk.localHashVector));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "vector-preview local-vector-preview" },
    });
    for (const [value, index] of __VLS_getVForSourceType((__VLS_ctx.previewVector(chunk.localHashVector)))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            key: (index),
        });
        (value);
    }
    if (chunk.localHashVector.length > 24) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.em, __VLS_intrinsicElements.em)({});
        (chunk.localHashVector.length);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.toggleVector(chunk.id, 'local');
            } },
        ...{ class: "ghost-btn vector-toggle" },
        type: "button",
    });
    (__VLS_ctx.isVectorExpanded(chunk.id, 'local') ? "收起完整向量" : "查看完整向量 JSON");
    if (__VLS_ctx.isVectorExpanded(chunk.id, 'local')) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.pre, __VLS_intrinsicElements.pre)({
            ...{ class: "vector-json" },
        });
        (__VLS_ctx.fullVectorText(chunk.localHashVector));
    }
}
/** @type {__VLS_StyleScopedClasses['knowledge-detail-page']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-header']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-back']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-header-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-content']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-chunk-card']} */ ;
/** @type {__VLS_StyleScopedClasses['chunk-title']} */ ;
/** @type {__VLS_StyleScopedClasses['chunk-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['chunk-editor']} */ ;
/** @type {__VLS_StyleScopedClasses['editor-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['compact-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-chunk-content']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-compare-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-panel']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-panel-title']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-toggle']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-json']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-panel']} */ ;
/** @type {__VLS_StyleScopedClasses['local-vector-panel']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-panel-title']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['local-vector-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-toggle']} */ ;
/** @type {__VLS_StyleScopedClasses['vector-json']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emit: emit,
            document: document,
            chunks: chunks,
            loading: loading,
            error: error,
            editingChunkId: editingChunkId,
            editContent: editContent,
            saving: saving,
            beginEdit: beginEdit,
            cancelEdit: cancelEdit,
            saveEdit: saveEdit,
            toggleVector: toggleVector,
            isVectorExpanded: isVectorExpanded,
            previewVector: previewVector,
            fullVectorText: fullVectorText,
            nonZeroCount: nonZeroCount,
            providerLabel: providerLabel,
        };
    },
    __typeEmits: {},
    __typeProps: {},
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
    __typeEmits: {},
    __typeProps: {},
});
; /* PartiallyEnd: #4569/main.vue */
