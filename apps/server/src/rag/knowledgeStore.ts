import { config } from "../config.js";
import { PostgresVectorStore } from "./postgresVectorStore.js";
import { vectorStore as jsonVectorStore } from "./vectorStore.js";

const postgresStore = new PostgresVectorStore();

/** 统一存储入口：通过 VECTOR_STORE_PROVIDER 切换 JSON 或 PostgreSQL。 */
export const knowledgeStore = config.database.provider.toLowerCase() === "postgres"
  ? postgresStore
  : {
      listDocuments: async () => jsonVectorStore.listDocuments(),
      getDocument: async (id: string) => jsonVectorStore.getDocument(id),
      listChunks: async (id?: string) => jsonVectorStore.listChunks(id),
      getStats: async () => ({ ...jsonVectorStore.getStats(), storageProvider: "json" }),
      addDocument: jsonVectorStore.addDocument.bind(jsonVectorStore),
      updateChunk: jsonVectorStore.updateChunk.bind(jsonVectorStore),
      deleteDocument: async (id: string) => jsonVectorStore.deleteDocument(id),
      search: jsonVectorStore.search.bind(jsonVectorStore)
    };
