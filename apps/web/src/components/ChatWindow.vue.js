import { nextTick, ref } from "vue";
import { streamChatMessage } from "../api/client";
const input = ref("退款规则是什么？"); // 输入框默认示例问题
const loading = ref(false); // 是否正在等待/接收回复
const error = ref(""); // 错误信息
const chatListRef = ref(null); // 消息列表 DOM，用于滚动到底部
const conversationId = ref("");
const messages = ref([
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
    if (!text || loading.value)
        return; // 空内容或进行中则忽略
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
    }
    catch (err) {
        error.value = err instanceof Error ? err.message : String(err);
        if (!messages.value[assistantIndex].content) {
            messages.value[assistantIndex].content = "流式回复失败，请检查后端日志或 API Key 配置。";
        }
    }
    finally {
        messages.value[assistantIndex].streaming = false; // 结束流式光标
        loading.value = false;
        await scrollToBottom();
    }
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "card chat-card" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "muted" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ref: "chatListRef",
    ...{ class: "chat-list" },
});
/** @type {typeof __VLS_ctx.chatListRef} */ ;
for (const [item, index] of __VLS_getVForSourceType((__VLS_ctx.messages))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
        key: (index),
        ...{ class: (['bubble', item.role]) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.pre, __VLS_intrinsicElements.pre)({});
    (item.content);
    if (item.streaming) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "stream-cursor" },
        });
    }
    if (item.handoffRequired) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "handoff-badge" },
        });
    }
    if (item.references?.length) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.details, __VLS_intrinsicElements.details)({
            ...{ class: "references" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.summary, __VLS_intrinsicElements.summary)({});
        (item.references.length);
        for (const [refItem, refIndex] of __VLS_getVForSourceType((item.references))) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
                key: (refIndex),
                ...{ class: "reference-item" },
            });
            __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
            (refIndex + 1);
            (refItem.sourceName);
            __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
            (refItem.score);
            __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
            (refItem.content);
        }
    }
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
    });
    (__VLS_ctx.error);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "chat-input-row" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.textarea)({
    ...{ onKeydown: (__VLS_ctx.send) },
    value: (__VLS_ctx.input),
    rows: "3",
    placeholder: "输入客户问题，例如：退款规则是什么？",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.send) },
    ...{ class: "primary-btn" },
    disabled: (__VLS_ctx.loading),
});
(__VLS_ctx.loading ? "回复中..." : "发送");
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-card']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-list']} */ ;
/** @type {__VLS_StyleScopedClasses['stream-cursor']} */ ;
/** @type {__VLS_StyleScopedClasses['handoff-badge']} */ ;
/** @type {__VLS_StyleScopedClasses['references']} */ ;
/** @type {__VLS_StyleScopedClasses['reference-item']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-input-row']} */ ;
/** @type {__VLS_StyleScopedClasses['primary-btn']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            input: input,
            loading: loading,
            error: error,
            chatListRef: chatListRef,
            messages: messages,
            send: send,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
