/**
 * 服务端共享 TypeScript 类型定义。
 * 供聊天、知识库、向量检索等模块复用。
 */

/** OpenAI 风格的消息角色 */
export type ChatRole = "system" | "user" | "assistant";

/** 单条聊天消息 */
export interface ChatMessage {
  role: ChatRole; // 消息角色
  content: string; // 消息文本内容
}

/** 知识库文档元信息（不含具体切片内容） */
export interface KnowledgeDocument {
  id: string; // 文档唯一 ID（UUID）
  name: string; // 原始文件名
  type: string; // 文件类型扩展名，如 pdf、docx
  createdAt: string; // ISO 8601 创建时间
  chunkCount: number; // 该文档被切分后的片段数量
}

/** 知识库文本切片，含向量 */
export interface KnowledgeChunk {
  id: string; // 切片唯一 ID
  documentId: string; // 所属文档 ID
  sourceName: string; // 来源文件名（便于展示引用）
  chunkIndex: number; // 在文档内的切片序号（从 0 开始）
  content: string; // 切片纯文本
  vector: number[]; // embedding 向量
  createdAt: string; // 创建时间
}

/** 向量检索单条结果 */
export interface SearchResult {
  chunk: KnowledgeChunk; // 命中的知识片段
  score: number; // 与查询的余弦相似度分数
}
