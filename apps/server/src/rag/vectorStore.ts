/**
 * 向量库持久化与检索。
 * MVP 使用 JSON 文件存储 documents 和 chunks，生产环境建议换 pgvector/Qdrant 等。
 */
import fs from "node:fs"; // 同步读写 JSON 文件
import path from "node:path";
import crypto from "node:crypto"; // 生成 UUID
import { config } from "../config.js";
import type { KnowledgeChunk, KnowledgeDocument, SearchResult } from "../types.js";
import { embedText, embedTexts, cosineSimilarity } from "./embeddingProvider.js"; // 统一 embedding 入口
import { embedText as embedTextLocal } from "./localEmbedding.js"; // 本地 hash 向量，用于前端对比展示
import type { TextChunk } from "./textSplitter.js";
import { rerankSearchResults } from "./reranker.js";

/** vector-store.json 文件结构 */
interface VectorStoreData {
  documents: KnowledgeDocument[]; // 文档元信息列表
  chunks: KnowledgeChunk[]; // 所有切片及向量
}

/**
 * MVP 版向量库。
 *
 * 为了方便你学习，这里先用 JSON 文件保存：
 * - documents：文档列表
 * - chunks：文档切片，每个切片带一个 vector
 *
 * 真实生产环境不建议用 JSON 文件，建议换成：
 * - PostgreSQL + pgvector
 * - Qdrant
 * - Milvus
 * - Pinecone
 */
export class VectorStore {
  private data: VectorStoreData = { documents: [], chunks: [] }; // 内存中的向量库数据

  constructor(private readonly filePath = config.paths.vectorStoreFile) {
    this.ensureFile(); // 确保 JSON 文件存在
    this.load(); // 启动时从磁盘加载
  }

  /** 返回所有文档元信息 */
  listDocuments() {
    return this.data.documents;
  }

  /** 按 ID 返回单篇文档。 */
  getDocument(documentId: string) {
    return this.data.documents.find((document) => document.id === documentId);
  }

  /**
   * 返回切片列表，可选按 documentId 过滤。
   * 每条切片额外附带 localHashVector 供前端对比 API 向量与本地 hash 向量。
   */
  listChunks(documentId?: string) {
    const chunks = documentId
      ? this.data.chunks.filter((chunk) => chunk.documentId === documentId) // 只取某文档的切片
      : this.data.chunks; // 全部切片

    return chunks
      .slice() // 浅拷贝，避免外部修改内部数组
      .sort((a, b) => {
        if (a.documentId === b.documentId) return a.chunkIndex - b.chunkIndex; // 同文档按切片序号
        return b.createdAt.localeCompare(a.createdAt); // 不同文档按创建时间倒序
      })
      .map((chunk) => ({
        ...chunk,
        localHashVector: embedTextLocal(chunk.content) // 实时计算 local-hash 向量（不持久化）
      }));
  }

  /** 返回向量库统计信息 */
  getStats() {
    return {
      documentCount: this.data.documents.length,
      chunkCount: this.data.chunks.length,
      vectorDim: config.rag.vectorDim,
      embeddingProvider: config.rag.embeddingProvider
    };
  }

  /**
   * 添加一篇文档：
   * 1. 生成 documentId
   * 2. 给每个 chunk 生成向量
   * 3. 保存到 JSON 文件
   */
  async addDocument(params: {
    name: string;
    type: string;
    chunks: TextChunk[];
  }) {
    const documentId = crypto.randomUUID(); // 文档唯一 ID
    const createdAt = new Date().toISOString(); // 统一时间戳

    const document: KnowledgeDocument = {
      id: documentId,
      name: params.name,
      type: params.type,
      createdAt,
      chunkCount: params.chunks.length
    };

    const vectors = await embedTexts(params.chunks.map((chunk) => chunk.content)); // 批量 embedding

    // 为每个文本切片创建 KnowledgeChunk 并关联向量
    const chunks: KnowledgeChunk[] = params.chunks.map((chunk, index) => ({
      id: crypto.randomUUID(),
      documentId,
      sourceName: params.name,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      vector: vectors[index], // 与 chunks 数组一一对应
      createdAt
    }));

    this.data.documents.unshift(document); // 新文档插到列表头部
    this.data.chunks.push(...chunks); // 追加所有切片
    this.save(); // 持久化到磁盘

    return document;
  }

  /** 编辑切片正文并重新生成 embedding，避免检索继续使用旧向量。 */
  async updateChunk(chunkId: string, content: string) {
    const chunk = this.data.chunks.find((item) => item.id === chunkId);
    if (!chunk) return undefined;

    chunk.content = content;
    chunk.vector = await embedText(content);
    this.save();

    return {
      ...chunk,
      localHashVector: embedTextLocal(content)
    };
  }

  /** 删除文档及其所有切片，返回是否删除成功 */
  deleteDocument(documentId: string) {
    const before = this.data.documents.length;
    this.data.documents = this.data.documents.filter((doc) => doc.id !== documentId);
    this.data.chunks = this.data.chunks.filter((chunk) => chunk.documentId !== documentId);
    this.save();
    return before !== this.data.documents.length; // 文档数变少说明删到了
  }

  /**
   * 根据用户问题检索最相关的 topK 个 chunk。
   * @param query 用户问题文本
   * @param topK 返回条数，默认 config.rag.topK
   */
  async search(query: string, topK = config.rag.topK): Promise<SearchResult[]> {
    const queryVector = await embedText(query); // 问题转向量
    const candidateCount = Math.max(topK, topK * config.rag.rerankCandidateMultiplier);
    const candidates = this.data.chunks
      .map((chunk) => ({
        chunk,
        score: cosineSimilarity(queryVector, chunk.vector) // 计算与每个切片的相似度
      }))
      .sort((a, b) => b.score - a.score) // 分数从高到低
      .slice(0, candidateCount);

    return rerankSearchResults(query, candidates, topK);
  }

  /** 确保 vector-store.json 所在目录和文件存在 */
  private ensureFile() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify({ documents: [], chunks: [] }, null, 2), "utf-8");
    }
  }

  /** 从磁盘加载 JSON 到内存 */
  private load() {
    try {
      const raw = fs.readFileSync(this.filePath, "utf-8");
      this.data = JSON.parse(raw) as VectorStoreData;
    } catch {
      this.data = { documents: [], chunks: [] }; // 文件损坏或不存在时用空数据
    }
  }

  /** 将内存数据写回磁盘 */
  private save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), "utf-8");
  }
}

// 简单单例。MVP 里够用，生产环境建议用依赖注入或服务层管理。
export const vectorStore = new VectorStore();
