import { ref } from "vue";
import { uploadKnowledgeFiles } from "../api/client";
const emit = defineEmits();
const selectedFiles = ref([]);
const inputKey = ref(0);
const loading = ref(false);
const message = ref("");
const error = ref("");
const failedFiles = ref([]);
const uploadPreview = ref([]);
function onFileChange(event) {
    const input = event.target;
    selectedFiles.value = Array.from(input.files ?? []).slice(0, 10);
    message.value = "";
    error.value = "";
    failedFiles.value = [];
}
function removeSelectedFile(index) {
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
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
    }
    finally {
        loading.value = false;
    }
}
function previewVector(vector) {
    return vector.slice(0, 8).map((value) => Number(value.toFixed(5))).join(", ");
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "card" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "muted" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
    ...{ class: "file-box" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    ...{ onChange: (__VLS_ctx.onFileChange) },
    key: (__VLS_ctx.inputKey),
    type: "file",
    multiple: true,
    accept: ".txt,.md,.json,.csv,.pdf,.docx,.xlsx",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
(__VLS_ctx.selectedFiles.length ? `已选择 ${__VLS_ctx.selectedFiles.length} 个文件` : "选择知识库文件");
if (__VLS_ctx.selectedFiles.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "selected-file-list" },
    });
    for (const [file, index] of __VLS_getVForSourceType((__VLS_ctx.selectedFiles))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            key: (`${file.name}-${file.size}`),
            ...{ class: "selected-file-row" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
        (file.name);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.selectedFiles.length))
                        return;
                    __VLS_ctx.removeSelectedFile(index);
                } },
            type: "button",
            'aria-label': "移除文件",
            title: "移除文件",
        });
    }
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.submit) },
    ...{ class: "primary-btn" },
    disabled: (__VLS_ctx.loading),
});
(__VLS_ctx.loading ? "解析并生成向量中..." : "批量上传并生成向量");
if (__VLS_ctx.message) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "success" },
    });
    (__VLS_ctx.message);
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
    });
    (__VLS_ctx.error);
}
if (__VLS_ctx.failedFiles.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "upload-failures" },
    });
    for (const [item] of __VLS_getVForSourceType((__VLS_ctx.failedFiles))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            key: (item.name),
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
        (item.name);
        (item.error);
    }
}
if (__VLS_ctx.uploadPreview.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
        ...{ class: "upload-preview" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "preview-heading" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.uploadPreview.length);
    for (const [item] of __VLS_getVForSourceType((__VLS_ctx.uploadPreview))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
            key: (item.document.id),
            ...{ class: "preview-document" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
        (item.document.name);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
        (item.document.chunkCount);
        for (const [chunk] of __VLS_getVForSourceType((item.chunks.slice(0, 3)))) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
                key: (chunk.id),
                ...{ class: "preview-chunk" },
            });
            __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
            (chunk.chunkIndex + 1);
            __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
            (chunk.content);
            __VLS_asFunctionalElement(__VLS_intrinsicElements.code, __VLS_intrinsicElements.code)({});
            (__VLS_ctx.previewVector(chunk.vector));
            (chunk.vector.length > 8 ? ", ..." : "");
        }
        if (item.chunks.length > 3) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
                ...{ class: "muted preview-more" },
            });
            (item.chunks.length - 3);
        }
    }
}
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['file-box']} */ ;
/** @type {__VLS_StyleScopedClasses['selected-file-list']} */ ;
/** @type {__VLS_StyleScopedClasses['selected-file-row']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['success']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-failures']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['preview-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['preview-document']} */ ;
/** @type {__VLS_StyleScopedClasses['preview-chunk']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['preview-more']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            selectedFiles: selectedFiles,
            inputKey: inputKey,
            loading: loading,
            message: message,
            error: error,
            failedFiles: failedFiles,
            uploadPreview: uploadPreview,
            onFileChange: onFileChange,
            removeSelectedFile: removeSelectedFile,
            submit: submit,
            previewVector: previewVector,
        };
    },
    __typeEmits: {},
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
    __typeEmits: {},
});
; /* PartiallyEnd: #4569/main.vue */
