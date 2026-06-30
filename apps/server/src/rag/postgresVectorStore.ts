import crypto from "node:crypto";
import { config } from "../config.js";
import { pool } from "../db/pool.js";
import type { KnowledgeChunk, KnowledgeDocument, SearchResult } from "../types.js";
import { embedText, embedTexts } from "./embeddingProvider.js";
import { embedText as embedTextLocal } from "./localEmbedding.js";
import { rerankSearchResults } from "./reranker.js";
import type { TextChunk } from "./textSplitter.js";

export class PostgresVectorStore {
  async listDocuments(): Promise<KnowledgeDocument[]> {
    const result = await pool.query("SELECT * FROM knowledge_documents ORDER BY created_at DESC");
    return result.rows.map(mapDocument);
  }

  async getDocument(documentId: string) {
    const result = await pool.query("SELECT * FROM knowledge_documents WHERE id = $1", [documentId]);
    return result.rows[0] ? mapDocument(result.rows[0]) : undefined;
  }

  async listChunks(documentId?: string) {
    const result = documentId
      ? await pool.query("SELECT * FROM knowledge_chunks WHERE document_id = $1 ORDER BY chunk_index", [documentId])
      : await pool.query("SELECT * FROM knowledge_chunks ORDER BY created_at DESC, chunk_index");
    return result.rows.map(mapChunkWithLocal);
  }

  async getStats() {
    const result = await pool.query(`SELECT
      (SELECT count(*)::int FROM knowledge_documents) AS document_count,
      (SELECT count(*)::int FROM knowledge_chunks) AS chunk_count`);
    return {
      documentCount: result.rows[0].document_count as number,
      chunkCount: result.rows[0].chunk_count as number,
      vectorDim: config.rag.vectorDim,
      embeddingProvider: config.rag.embeddingProvider,
      storageProvider: "postgres"
    };
  }

  async addDocument(params: { name: string; type: string; chunks: TextChunk[] }) {
    const documentId = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const vectors = await embedTexts(params.chunks.map((chunk) => chunk.content));
    const document: KnowledgeDocument = {
      id: documentId,
      name: params.name,
      type: params.type,
      createdAt,
      chunkCount: params.chunks.length
    };
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "INSERT INTO knowledge_documents(id,name,type,created_at,chunk_count) VALUES($1,$2,$3,$4,$5)",
        [document.id, document.name, document.type, document.createdAt, document.chunkCount]
      );
      for (let index = 0; index < params.chunks.length; index += 1) {
        const chunk = params.chunks[index];
        await client.query(
          `INSERT INTO knowledge_chunks(id,document_id,source_name,chunk_index,content,embedding,created_at)
           VALUES($1,$2,$3,$4,$5,$6::vector,$7)`,
          [crypto.randomUUID(), documentId, params.name, chunk.chunkIndex, chunk.content, vectorLiteral(vectors[index]), createdAt]
        );
      }
      await client.query("COMMIT");
      return document;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async updateChunk(chunkId: string, content: string) {
    const vector = await embedText(content);
    const result = await pool.query(
      "UPDATE knowledge_chunks SET content=$2, embedding=$3::vector WHERE id=$1 RETURNING *",
      [chunkId, content, vectorLiteral(vector)]
    );
    return result.rows[0] ? mapChunkWithLocal(result.rows[0]) : undefined;
  }

  async deleteDocument(documentId: string) {
    const result = await pool.query("DELETE FROM knowledge_documents WHERE id=$1", [documentId]);
    return Boolean(result.rowCount);
  }

  async search(query: string, topK = config.rag.topK): Promise<SearchResult[]> {
    const queryVector = await embedText(query);
    const candidateCount = Math.max(topK, topK * config.rag.rerankCandidateMultiplier);
    const result = await pool.query(
      `SELECT *, 1 - (embedding <=> $1::vector) AS similarity
       FROM knowledge_chunks ORDER BY embedding <=> $1::vector LIMIT $2`,
      [vectorLiteral(queryVector), candidateCount]
    );
    const candidates = result.rows.map((row) => ({ chunk: mapChunk(row), score: Number(row.similarity) }));
    return rerankSearchResults(query, candidates, topK);
  }
}

function mapDocument(row: Record<string, unknown>): KnowledgeDocument {
  return {
    id: String(row.id), name: String(row.name), type: String(row.type),
    createdAt: new Date(String(row.created_at)).toISOString(), chunkCount: Number(row.chunk_count)
  };
}

function mapChunk(row: Record<string, unknown>): KnowledgeChunk {
  return {
    id: String(row.id), documentId: String(row.document_id), sourceName: String(row.source_name),
    chunkIndex: Number(row.chunk_index), content: String(row.content), vector: parseVector(row.embedding),
    createdAt: new Date(String(row.created_at)).toISOString()
  };
}

function mapChunkWithLocal(row: Record<string, unknown>) {
  const chunk = mapChunk(row);
  return { ...chunk, localHashVector: embedTextLocal(chunk.content) };
}

function parseVector(value: unknown) {
  if (Array.isArray(value)) return value.map(Number);
  return String(value).replace(/^\[|\]$/g, "").split(",").filter(Boolean).map(Number);
}

function vectorLiteral(vector: number[]) {
  return `[${vector.join(",")}]`;
}
