import { onMounted, ref } from "vue";
import { fetchAdminOverview } from "./api/client";
import AdminLogin from "./components/AdminLogin.vue";
import ChatWindow from "./components/ChatWindow.vue";
import KnowledgeList from "./components/KnowledgeList.vue";
import KnowledgeUpload from "./components/KnowledgeUpload.vue";
import ServiceDesk from "./components/ServiceDesk.vue";
import SettingsPanel from "./components/SettingsPanel.vue";
import WebChatWidget from "./components/WebChatWidget.vue";
const token = ref(localStorage.getItem("admin_token") ?? "");
const checking = ref(Boolean(token.value));
const activeView = ref("knowledge");
const refreshKey = ref(0);
function loggedIn(value) { token.value = value; localStorage.setItem("admin_token", value); }
function logout() { token.value = ""; localStorage.removeItem("admin_token"); }
function refreshKnowledge() { refreshKey.value += 1; }
onMounted(async () => {
    if (!token.value)
        return;
    try {
        await fetchAdminOverview(token.value);
    }
    catch {
        logout();
    }
    finally {
        checking.value = false;
    }
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
if (__VLS_ctx.checking) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "app-loading" },
    });
}
else if (!__VLS_ctx.token) {
    /** @type {[typeof AdminLogin, ]} */ ;
    // @ts-ignore
    const __VLS_0 = __VLS_asFunctionalComponent(AdminLogin, new AdminLogin({
        ...{ 'onLoggedIn': {} },
    }));
    const __VLS_1 = __VLS_0({
        ...{ 'onLoggedIn': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_0));
    let __VLS_3;
    let __VLS_4;
    let __VLS_5;
    const __VLS_6 = {
        onLoggedIn: (__VLS_ctx.loggedIn)
    };
    var __VLS_2;
}
else {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({
        ...{ class: "admin-topbar" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.nav, __VLS_intrinsicElements.nav)({
        'aria-label': "后台功能",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!!(__VLS_ctx.checking))
                    return;
                if (!!(!__VLS_ctx.token))
                    return;
                __VLS_ctx.activeView = 'knowledge';
            } },
        ...{ class: ({ active: __VLS_ctx.activeView === 'knowledge' }) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!!(__VLS_ctx.checking))
                    return;
                if (!!(!__VLS_ctx.token))
                    return;
                __VLS_ctx.activeView = 'conversations';
            } },
        ...{ class: ({ active: __VLS_ctx.activeView === 'conversations' }) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!!(__VLS_ctx.checking))
                    return;
                if (!!(!__VLS_ctx.token))
                    return;
                __VLS_ctx.activeView = 'settings';
            } },
        ...{ class: ({ active: __VLS_ctx.activeView === 'settings' }) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.logout) },
        ...{ class: "topbar-logout" },
    });
    if (__VLS_ctx.activeView === 'knowledge') {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
            ...{ class: "app-shell admin-content" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
            ...{ class: "layout-grid" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "left-panel" },
        });
        /** @type {[typeof KnowledgeUpload, ]} */ ;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent(KnowledgeUpload, new KnowledgeUpload({
            ...{ 'onUploaded': {} },
        }));
        const __VLS_8 = __VLS_7({
            ...{ 'onUploaded': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        let __VLS_10;
        let __VLS_11;
        let __VLS_12;
        const __VLS_13 = {
            onUploaded: (__VLS_ctx.refreshKnowledge)
        };
        var __VLS_9;
        /** @type {[typeof KnowledgeList, ]} */ ;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent(KnowledgeList, new KnowledgeList({
            ...{ 'onDeleted': {} },
            refreshKey: (__VLS_ctx.refreshKey),
        }));
        const __VLS_15 = __VLS_14({
            ...{ 'onDeleted': {} },
            refreshKey: (__VLS_ctx.refreshKey),
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        let __VLS_17;
        let __VLS_18;
        let __VLS_19;
        const __VLS_20 = {
            onDeleted: (__VLS_ctx.refreshKnowledge)
        };
        var __VLS_16;
        /** @type {[typeof ChatWindow, ]} */ ;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent(ChatWindow, new ChatWindow({}));
        const __VLS_22 = __VLS_21({}, ...__VLS_functionalComponentArgsRest(__VLS_21));
    }
    else if (__VLS_ctx.activeView === 'conversations') {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
            ...{ class: "admin-content wide-content" },
        });
        /** @type {[typeof ServiceDesk, ]} */ ;
        // @ts-ignore
        const __VLS_24 = __VLS_asFunctionalComponent(ServiceDesk, new ServiceDesk({
            token: (__VLS_ctx.token),
        }));
        const __VLS_25 = __VLS_24({
            token: (__VLS_ctx.token),
        }, ...__VLS_functionalComponentArgsRest(__VLS_24));
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
            ...{ class: "admin-content" },
        });
        /** @type {[typeof SettingsPanel, ]} */ ;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent(SettingsPanel, new SettingsPanel({
            token: (__VLS_ctx.token),
        }));
        const __VLS_28 = __VLS_27({
            token: (__VLS_ctx.token),
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
    }
}
/** @type {[typeof WebChatWidget, ]} */ ;
// @ts-ignore
const __VLS_30 = __VLS_asFunctionalComponent(WebChatWidget, new WebChatWidget({}));
const __VLS_31 = __VLS_30({}, ...__VLS_functionalComponentArgsRest(__VLS_30));
/** @type {__VLS_StyleScopedClasses['app-loading']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-topbar']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar-logout']} */ ;
/** @type {__VLS_StyleScopedClasses['app-shell']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-content']} */ ;
/** @type {__VLS_StyleScopedClasses['layout-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['left-panel']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-content']} */ ;
/** @type {__VLS_StyleScopedClasses['wide-content']} */ ;
/** @type {__VLS_StyleScopedClasses['admin-content']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            AdminLogin: AdminLogin,
            ChatWindow: ChatWindow,
            KnowledgeList: KnowledgeList,
            KnowledgeUpload: KnowledgeUpload,
            ServiceDesk: ServiceDesk,
            SettingsPanel: SettingsPanel,
            WebChatWidget: WebChatWidget,
            token: token,
            checking: checking,
            activeView: activeView,
            refreshKey: refreshKey,
            loggedIn: loggedIn,
            logout: logout,
            refreshKnowledge: refreshKnowledge,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
