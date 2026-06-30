import { ref } from "vue";
import { sendChannelMessage, submitSatisfaction } from "../api/client";
const open = ref(false);
const input = ref("");
const loading = ref(false);
const conversationId = ref("");
const rated = ref(false);
const messages = ref([{ role: "assistant", content: "您好，请问有什么可以帮您？" }]);
async function send() {
    const text = input.value.trim();
    if (!text || loading.value)
        return;
    messages.value.push({ role: "user", content: text });
    input.value = "";
    loading.value = true;
    rated.value = false;
    try {
        const result = await sendChannelMessage({ message: text, conversationId: conversationId.value || undefined, externalUserId: "web-widget-demo" });
        conversationId.value = result.conversationId;
        messages.value.push({ role: "assistant", content: result.answer, handoff: result.handoffRequired });
    }
    finally {
        loading.value = false;
    }
}
async function rate(value) { if (!conversationId.value)
    return; await submitSatisfaction(conversationId.value, value); rated.value = true; }
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.open = !__VLS_ctx.open;
        } },
    ...{ class: "widget-launcher" },
    'aria-label': "打开网页客服",
    title: "网页客服",
});
if (__VLS_ctx.open) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
        ...{ class: "widget-panel" },
        'aria-label': "网页客服浮窗",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.open))
                    return;
                __VLS_ctx.open = false;
            } },
        'aria-label': "关闭",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "widget-messages" },
    });
    for (const [message, index] of __VLS_getVForSourceType((__VLS_ctx.messages))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
            key: (index),
            ...{ class: (message.role) },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
        (message.content);
        if (message.handoff) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
        }
    }
    if (__VLS_ctx.conversationId && !__VLS_ctx.rated) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "rating-row" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
        for (const [value] of __VLS_getVForSourceType((5))) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
                ...{ onClick: (...[$event]) => {
                        if (!(__VLS_ctx.open))
                            return;
                        if (!(__VLS_ctx.conversationId && !__VLS_ctx.rated))
                            return;
                        __VLS_ctx.rate(value);
                    } },
                key: (value),
            });
            (value);
        }
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
        ...{ onSubmit: (__VLS_ctx.send) },
        ...{ class: "widget-input" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        placeholder: "请输入问题",
    });
    (__VLS_ctx.input);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        disabled: (__VLS_ctx.loading),
    });
}
/** @type {__VLS_StyleScopedClasses['widget-launcher']} */ ;
/** @type {__VLS_StyleScopedClasses['widget-panel']} */ ;
/** @type {__VLS_StyleScopedClasses['widget-messages']} */ ;
/** @type {__VLS_StyleScopedClasses['rating-row']} */ ;
/** @type {__VLS_StyleScopedClasses['widget-input']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            open: open,
            input: input,
            loading: loading,
            conversationId: conversationId,
            rated: rated,
            messages: messages,
            send: send,
            rate: rate,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
