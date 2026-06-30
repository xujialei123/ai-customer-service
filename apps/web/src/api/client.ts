/**
 * 后端 API 客户端封装。
 * 提供知识库 CRUD 与聊天（普通/流式）的请求方法。
 */

/** 知识库文档（与后端 KnowledgeDocument 对应） */
function adminAuthorization(): Record<string, string> {
  const token = localStorage.getItem("admin_token") ?? "";
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface KnowledgeDocument {
  id: string;
  name: string;
  type: string;
  createdAt: string;
  chunkCount: number;
}

/** 向量库统计信息 */
export interface KnowledgeStats {
  documentCount: number;
  chunkCount: number;
  vectorDim: number;
  embeddingProvider: string;
  storageProvider?: string;
}

/** 知识库切片（含 API 向量与 local-hash 对比向量） */
export interface KnowledgeChunk {
  id: string;
  documentId: string;
  sourceName: string;
  chunkIndex: number;
  content: string;
  vector: number[];
  localHashVector: number[];
  createdAt: string;
}

export interface UploadedKnowledgeDocument {
  document: KnowledgeDocument;
  chunks: KnowledgeChunk[];
}

/** 聊天回复中的检索引用 */
export interface ChatReference {
  sourceName: string;
  content: string;
  score: number;
}

export interface CustomerProfile {
  name?: string; phone?: string; email?: string; tags?: string[]; notes?: string;
}

export interface Conversation {
  id: string;
  channel: "web" | "wecom" | "openclaw" | "api";
  externalUserId: string;
  status: "ai" | "human" | "closed";
  handoffReason?: string;
  customer: CustomerProfile;
  messages: Array<{ id: string; role: "user" | "assistant" | "system"; content: string; createdAt: string }>;
  satisfaction?: { rating: number; comment?: string; createdAt: string };
  createdAt: string;
  updatedAt: string;
}

export interface ReplyScript {
  id: string; title: string; category: string; content: string; enabled: boolean; updatedAt: string;
}

export async function loginAdmin(username: string, password: string) {
  const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ token: string; user: { username: string } }>;
}

async function adminRequest<T>(path: string, token: string, init?: RequestInit) {
  const response = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...init?.headers } });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<T>;
}

export function fetchAdminOverview(token: string) {
  return adminRequest<{ rag: { total: number; hits: number; misses: number; hitRate: number; handoffs: number }; channels: Record<string, { configured: boolean; localFallback?: boolean }>; tickets: unknown[] }>("/api/admin/overview", token);
}

export function fetchConversations(token: string) {
  return adminRequest<{ conversations: Conversation[] }>("/api/admin/conversations", token);
}

export function updateConversationCustomer(token: string, id: string, customer: CustomerProfile) {
  return adminRequest<{ conversation: Conversation }>(`/api/admin/conversations/${id}/customer`, token, { method: "PATCH", body: JSON.stringify(customer) });
}

export function updateConversationHandoff(token: string, id: string, status: Conversation["status"], reason = "客服手动处理") {
  return adminRequest<{ conversation: Conversation }>(`/api/admin/conversations/${id}/handoff`, token, { method: "PATCH", body: JSON.stringify({ status, reason }) });
}

export function fetchReplyScripts(token: string) {
  return adminRequest<{ scripts: ReplyScript[] }>("/api/admin/reply-scripts", token);
}

export function saveReplyScript(token: string, script: Partial<ReplyScript> & Pick<ReplyScript, "title" | "content">) {
  return adminRequest<{ script: ReplyScript }>("/api/admin/reply-scripts", token, { method: "POST", body: JSON.stringify(script) });
}

export function deleteReplyScript(token: string, id: string) {
  return adminRequest<{ ok: boolean }>(`/api/admin/reply-scripts/${id}`, token, { method: "DELETE" });
}

export async function sendChannelMessage(params: { message: string; conversationId?: string; externalUserId?: string; customer?: CustomerProfile }) {
  const response = await fetch("/api/channels/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...params, channel: "web" }) });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ conversationId: string; answer: string; references: ChatReference[]; handoffRequired: boolean }>;
}

export async function submitSatisfaction(conversationId: string, rating: number, comment = "") {
  const response = await fetch(`/api/conversations/${conversationId}/satisfaction`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, comment }) });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

/** GET /api/knowledge — 拉取文档、切片、统计 */
export async function fetchKnowledge(query = "") {
  const searchParams = new URLSearchParams();
  if (query.trim()) searchParams.set("q", query.trim());
  const suffix = searchParams.size ? `?${searchParams.toString()}` : "";
  const response = await fetch(`/api/knowledge${suffix}`, { headers: adminAuthorization() });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{
    documents: KnowledgeDocument[];
    chunks: KnowledgeChunk[];
    stats: KnowledgeStats;
    search: {
      query: string;
      documentCount: number;
      chunkCount: number;
    };
  }>;
}

/** POST /api/knowledge/upload — 上传文件并触发向量化 */
export async function uploadKnowledgeFiles(files: File[]) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));

  const response = await fetch("/api/knowledge/upload", {
    method: "POST",
    headers: adminAuthorization(),
    body: form // multipart，不设 Content-Type，浏览器自动带 boundary
  });

  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{
    message: string;
    uploaded: UploadedKnowledgeDocument[];
    failed: Array<{ name: string; error: string }>;
  }>;
}

/** 兼容单文件调用。 */
export async function uploadKnowledgeFile(file: File) {
  return uploadKnowledgeFiles([file]);
}

/** GET /api/knowledge/:id — 获取单篇文档及全部切片。 */
export async function fetchKnowledgeDocument(documentId: string) {
  const response = await fetch(`/api/knowledge/${documentId}`, { headers: adminAuthorization() });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{
    document: KnowledgeDocument;
    chunks: KnowledgeChunk[];
  }>;
}

/** PATCH /api/knowledge/chunks/:id — 编辑切片并重新生成向量。 */
export async function updateKnowledgeChunk(chunkId: string, content: string) {
  const response = await fetch(`/api/knowledge/chunks/${chunkId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...adminAuthorization() },
    body: JSON.stringify({ content })
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ message: string; chunk: KnowledgeChunk }>;
}

/** DELETE /api/knowledge/:id — 删除指定文档 */
export async function deleteKnowledgeDocument(documentId: string) {
  const response = await fetch(`/api/knowledge/${documentId}`, {
    method: "DELETE",
    headers: adminAuthorization()
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

/** POST /api/chat — 非流式聊天 */
export async function sendChatMessage(message: string, topK = 5) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message, topK })
  });

  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ answer: string; references: ChatReference[] }>;
}

/**
 * POST /api/chat/stream — 流式聊天，通过 SSE 回调推送引用与增量文本。
 */
export async function streamChatMessage(params: {
  message: string;
  topK?: number;
  conversationId?: string;
  onMeta?: (meta: { conversationId: string; handoffRequired: boolean; handoffReason?: string }) => void;
  onReferences?: (references: ChatReference[]) => void;
  onDelta?: (delta: string) => void;
}) {
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: params.message, topK: params.topK ?? 5, conversationId: params.conversationId, channel: "web" })
  });

  if (!response.ok || !response.body) throw new Error(await response.text());

  const reader = response.body.getReader(); // 读取 SSE 响应流
  const decoder = new TextDecoder();
  let buffer = ""; // 未完整解析的事件缓冲

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split(/\n\n/); // SSE 事件以双换行分隔
    buffer = events.pop() ?? ""; // 最后一个可能不完整

    for (const eventText of events) {
      const event = parseSseEvent(eventText);
      if (!event) continue;

      if (event.event === "meta") {
        params.onMeta?.(JSON.parse(event.data));
      } else if (event.event === "references") {
        params.onReferences?.(JSON.parse(event.data) as ChatReference[]);
      } else if (event.event === "delta") {
        params.onDelta?.(JSON.parse(event.data) as string); // delta 是 JSON 字符串化的单段文本
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      } else if (event.event === "error") {
        const payload = JSON.parse(event.data) as { message?: string };
        throw new Error(payload.message ?? "流式聊天请求失败");
      }
    }
  }
}

/** 解析单条 SSE 事件文本为 { event, data } */
function parseSseEvent(eventText: string) {
  const lines = eventText.split(/\r?\n/);
  const event = lines.find((line) => line.startsWith("event:"))?.slice(6).trim(); // 事件名
  const data = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n"); // 支持多行 data

  if (!event || !data) return null;
  return { event, data };
}
