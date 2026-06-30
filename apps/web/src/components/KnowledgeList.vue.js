import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { deleteKnowledgeDocument, fetchKnowledge } from "../api/client";
import KnowledgeDetail from "./KnowledgeDetail.vue";
const props = defineProps();
const emit = defineEmits();
const documents = ref([]);
const stats = ref(null);
const loading = ref(false);
const error = ref("");
const searchQuery = ref("");
const appliedQuery = ref("");
const matchedChunkCount = ref(0);
const selectedDocumentId = ref("");
let searchTimer;
async function load(query = appliedQuery.value) {
    loading.value = true;
    error.value = "";
    try {
        const result = await fetchKnowledge(query);
        documents.value = result.documents;
        stats.value = result.stats;
        appliedQuery.value = result.search.query;
        matchedChunkCount.value = result.search.chunkCount;
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
    finally {
        loading.value = false;
    }
}
function scheduleSearch() {
    if (searchTimer)
        clearTimeout(searchTimer);
    searchTimer = setTimeout(() => void load(searchQuery.value), 300);
}
function clearSearch() {
    searchQuery.value = "";
    if (searchTimer)
        clearTimeout(searchTimer);
    void load("");
}
async function remove(documentId) {
    error.value = "";
    try {
        await deleteKnowledgeDocument(documentId);
        emit("deleted");
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
}
function openDetail(documentId) {
    selectedDocumentId.value = documentId;
}
function closeDetail() {
    selectedDocumentId.value = "";
}
onMounted(() => load());
onBeforeUnmount(() => {
    if (searchTimer)
        clearTimeout(searchTimer);
});
watch(searchQuery, scheduleSearch);
watch(() => props.refreshKey, () => load());
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "card" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "card-header" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (() => __VLS_ctx.load()) },
    ...{ class: "ghost-btn" },
    type: "button",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "knowledge-search" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "search",
    placeholder: "搜索文件名、类型或切片内容",
    'aria-label': "搜索知识库",
});
(__VLS_ctx.searchQuery);
if (__VLS_ctx.searchQuery) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.clearSearch) },
        ...{ class: "ghost-btn" },
        type: "button",
    });
}
if (__VLS_ctx.appliedQuery && !__VLS_ctx.loading) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "muted search-summary" },
    });
    (__VLS_ctx.appliedQuery);
    (__VLS_ctx.documents.length);
    (__VLS_ctx.matchedChunkCount);
}
if (__VLS_ctx.stats) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "stats-grid" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (__VLS_ctx.stats.documentCount);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (__VLS_ctx.stats.chunkCount);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (__VLS_ctx.stats.vectorDim);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
}
if (__VLS_ctx.stats) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "muted provider-line" },
    });
    (__VLS_ctx.stats.embeddingProvider);
}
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
if (!__VLS_ctx.documents.length && !__VLS_ctx.loading) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "empty" },
    });
    (__VLS_ctx.appliedQuery ? "没有找到匹配的知识内容。" : "暂无知识库文档。先上传一个产品说明、退款规则或 FAQ。");
}
for (const [doc] of __VLS_getVForSourceType((__VLS_ctx.documents))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
        key: (doc.id),
        ...{ class: "doc-item" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "doc-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "doc-main" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
    (doc.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
    (doc.type);
    (doc.chunkCount);
    (new Date(doc.createdAt).toLocaleString());
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "doc-actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.openDetail(doc.id);
            } },
        ...{ class: "ghost-btn" },
        type: "button",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.remove(doc.id);
            } },
        ...{ class: "danger-btn" },
        type: "button",
    });
}
if (__VLS_ctx.selectedDocumentId) {
    /** @type {[typeof KnowledgeDetail, ]} */ ;
    // @ts-ignore
    const __VLS_0 = __VLS_asFunctionalComponent(KnowledgeDetail, new KnowledgeDetail({
        ...{ 'onClose': {} },
        ...{ 'onUpdated': {} },
        documentId: (__VLS_ctx.selectedDocumentId),
        stats: (__VLS_ctx.stats),
    }));
    const __VLS_1 = __VLS_0({
        ...{ 'onClose': {} },
        ...{ 'onUpdated': {} },
        documentId: (__VLS_ctx.selectedDocumentId),
        stats: (__VLS_ctx.stats),
    }, ...__VLS_functionalComponentArgsRest(__VLS_0));
    let __VLS_3;
    let __VLS_4;
    let __VLS_5;
    const __VLS_6 = {
        onClose: (__VLS_ctx.closeDetail)
    };
    const __VLS_7 = {
        onUpdated: (...[$event]) => {
            if (!(__VLS_ctx.selectedDocumentId))
                return;
            __VLS_ctx.load();
        }
    };
    var __VLS_2;
}
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-header']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['knowledge-search']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['search-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['stats-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['provider-line']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['empty']} */ ;
/** @type {__VLS_StyleScopedClasses['doc-item']} */ ;
/** @type {__VLS_StyleScopedClasses['doc-row']} */ ;
/** @type {__VLS_StyleScopedClasses['doc-main']} */ ;
/** @type {__VLS_StyleScopedClasses['doc-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['ghost-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['danger-btn']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            KnowledgeDetail: KnowledgeDetail,
            documents: documents,
            stats: stats,
            loading: loading,
            error: error,
            searchQuery: searchQuery,
            appliedQuery: appliedQuery,
            matchedChunkCount: matchedChunkCount,
            selectedDocumentId: selectedDocumentId,
            load: load,
            clearSearch: clearSearch,
            remove: remove,
            openDetail: openDetail,
            closeDetail: closeDetail,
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
