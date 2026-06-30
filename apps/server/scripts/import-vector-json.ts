import fs from "node:fs/promises";
import { config } from "../src/config.js";
import { pool, closeDatabase } from "../src/db/pool.js";
import type { KnowledgeChunk, KnowledgeDocument } from "../src/types.js";

interface VectorData { documents: KnowledgeDocument[]; chunks: KnowledgeChunk[] }

async function importJson() {
  const data = JSON.parse(await fs.readFile(config.paths.vectorStoreFile, "utf8")) as VectorData;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const document of data.documents) {
      await client.query(
        `INSERT INTO knowledge_documents(id,name,type,created_at,chunk_count)
         VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING`,
        [document.id, document.name, document.type, document.createdAt, document.chunkCount]
      );
    }
    for (const chunk of data.chunks) {
      await client.query(
        `INSERT INTO knowledge_chunks(id,document_id,source_name,chunk_index,content,embedding,created_at)
         VALUES($1,$2,$3,$4,$5,$6::vector,$7) ON CONFLICT(id) DO NOTHING`,
        [chunk.id, chunk.documentId, chunk.sourceName, chunk.chunkIndex, chunk.content, `[${chunk.vector.join(",")}]`, chunk.createdAt]
      );
    }
    await client.query("COMMIT");
    console.log(`Imported ${data.documents.length} documents and ${data.chunks.length} chunks.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

importJson().finally(closeDatabase);
