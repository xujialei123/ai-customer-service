/**
 * 后端 API 客户端封装。
 * 提供知识库 CRUD 与聊天（普通/流式）的请求方法。
 */
/** 知识库文档（与后端 KnowledgeDocument 对应） */
function adminAuthorization() {
    const token = localStorage.getItem("admin_token") ?? "";
    return token ? { Authorization: `Bearer ${token}` } : {};
}
export async function loginAdmin(username, password) {
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
async function adminRequest(path, token, init) {
    const response = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...init?.headers } });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
export function fetchAdminOverview(token) {
    return adminRequest("/api/admin/overview", token);
}
export function fetchConversations(token) {
    return adminRequest("/api/admin/conversations", token);
}
export function updateConversationCustomer(token, id, customer) {
    return adminRequest(`/api/admin/conversations/${id}/customer`, token, { method: "PATCH", body: JSON.stringify(customer) });
}
export function updateConversationHandoff(token, id, status, reason = "客服手动处理") {
    return adminRequest(`/api/admin/conversations/${id}/handoff`, token, { method: "PATCH", body: JSON.stringify({ status, reason }) });
}
export function fetchReplyScripts(token) {
    return adminRequest("/api/admin/reply-scripts", token);
}
export function saveReplyScript(token, script) {
    return adminRequest("/api/admin/reply-scripts", token, { method: "POST", body: JSON.stringify(script) });
}
export function deleteReplyScript(token, id) {
    return adminRequest(`/api/admin/reply-scripts/${id}`, token, { method: "DELETE" });
}
export async function sendChannelMessage(params) {
    const response = await fetch("/api/channels/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...params, channel: "web" }) });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
export async function submitSatisfaction(conversationId, rating, comment = "") {
    const response = await fetch(`/api/conversations/${conversationId}/satisfaction`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, comment }) });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** GET /api/knowledge — 拉取文档、切片、统计 */
export async function fetchKnowledge(query = "") {
    const searchParams = new URLSearchParams();
    if (query.trim())
        searchParams.set("q", query.trim());
    const suffix = searchParams.size ? `?${searchParams.toString()}` : "";
    const response = await fetch(`/api/knowledge${suffix}`, { headers: adminAuthorization() });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** POST /api/knowledge/upload — 上传文件并触发向量化 */
export async function uploadKnowledgeFiles(files) {
    const form = new FormData();
    files.forEach((file) => form.append("files", file));
    const response = await fetch("/api/knowledge/upload", {
        method: "POST",
        headers: adminAuthorization(),
        body: form // multipart，不设 Content-Type，浏览器自动带 boundary
    });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** 兼容单文件调用。 */
export async function uploadKnowledgeFile(file) {
    return uploadKnowledgeFiles([file]);
}
/** GET /api/knowledge/:id — 获取单篇文档及全部切片。 */
export async function fetchKnowledgeDocument(documentId) {
    const response = await fetch(`/api/knowledge/${documentId}`, { headers: adminAuthorization() });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** PATCH /api/knowledge/chunks/:id — 编辑切片并重新生成向量。 */
export async function updateKnowledgeChunk(chunkId, content) {
    const response = await fetch(`/api/knowledge/chunks/${chunkId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...adminAuthorization() },
        body: JSON.stringify({ content })
    });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** DELETE /api/knowledge/:id — 删除指定文档 */
export async function deleteKnowledgeDocument(documentId) {
    const response = await fetch(`/api/knowledge/${documentId}`, {
        method: "DELETE",
        headers: adminAuthorization()
    });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/** POST /api/chat — 非流式聊天 */
export async function sendChatMessage(message, topK = 5) {
    const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message, topK })
    });
    if (!response.ok)
        throw new Error(await response.text());
    return response.json();
}
/**
 * POST /api/chat/stream — 流式聊天，通过 SSE 回调推送引用与增量文本。
 */
export async function streamChatMessage(params) {
    const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: params.message, topK: params.topK ?? 5, conversationId: params.conversationId, channel: "web" })
    });
    if (!response.ok || !response.body)
        throw new Error(await response.text());
    const reader = response.body.getReader(); // 读取 SSE 响应流
    const decoder = new TextDecoder();
    let buffer = ""; // 未完整解析的事件缓冲
    while (true) {
        const { value, done } = await reader.read();
        if (done)
            break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\n\n/); // SSE 事件以双换行分隔
        buffer = events.pop() ?? ""; // 最后一个可能不完整
        for (const eventText of events) {
            const event = parseSseEvent(eventText);
            if (!event)
                continue;
            if (event.event === "meta") {
                params.onMeta?.(JSON.parse(event.data));
            }
            else if (event.event === "references") {
                params.onReferences?.(JSON.parse(event.data));
            }
            else if (event.event === "delta") {
                params.onDelta?.(JSON.parse(event.data)); // delta 是 JSON 字符串化的单段文本
                await new Promise((resolve) => requestAnimationFrame(() => resolve()));
            }
            else if (event.event === "error") {
                const payload = JSON.parse(event.data);
                throw new Error(payload.message ?? "流式聊天请求失败");
            }
        }
    }
}
/** 解析单条 SSE 事件文本为 { event, data } */
function parseSseEvent(eventText) {
    const lines = eventText.split(/\r?\n/);
    const event = lines.find((line) => line.startsWith("event:"))?.slice(6).trim(); // 事件名
    const data = lines
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n"); // 支持多行 data
    if (!event || !data)
        return null;
    return { event, data };
}
