/**
 * 服务端全局配置模块。
 * 从 .env 环境变量读取配置，并提供类型安全的 config 对象。
 */
import path from "node:path"; // 路径拼接与解析
import { fileURLToPath } from "node:url"; // 将 import.meta.url 转为文件路径（ESM 下无 __dirname）
import dotenv from "dotenv"; // 加载 .env 文件到 process.env

// ESM 模块中获取当前文件所在目录（等价于 CommonJS 的 __dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, ".."); // apps/server 根目录
const workspaceRoot = path.resolve(serverRoot, "../.."); // monorepo 项目根目录

// 从可能的位置加载 .env。
// 这样无论你在项目根目录启动，还是在 apps/server 目录启动，都能读到配置。
for (const envPath of [
  path.resolve(process.cwd(), ".env"), // 当前工作目录下的 .env
  path.resolve(process.cwd(), "../../.env"), // 从 apps/server 启动时向上两级
  path.resolve(workspaceRoot, ".env") // 项目根目录的 .env
]) {
  dotenv.config({ path: envPath, override: false }); // override: false 表示后加载的不覆盖已有变量
}

/**
 * 从环境变量读取数字，无效或未设置时返回默认值。
 * @param name 环境变量名
 * @param defaultValue 解析失败时的默认值
 */
function numberFromEnv(name: string, defaultValue: number) {
  const value = process.env[name]; // 读取原始字符串
  if (!value) return defaultValue; // 未设置则使用默认
  const parsed = Number(value); // 尝试转为数字
  return Number.isFinite(parsed) ? parsed : defaultValue; // NaN/Infinity 时回退默认
}

/** 导出全局配置对象，供各模块引用 */
export const config = {
  port: numberFromEnv("PORT", 3001), // HTTP 服务监听端口
  nodeEnv: process.env.NODE_ENV ?? "development", // 运行环境：development / production

  agnes: {
    // Agnes/Agenes 目前常见的是 OpenAI-compatible 接口。
    apiKey: process.env.AGNES_API_KEY ?? "", // 对话模型 API Key，空则走 Mock
    baseUrl: process.env.AGNES_BASE_URL ?? "https://apihub.agnes-ai.com/v1", // OpenAI 兼容 API 基地址
    model: process.env.AGNES_MODEL ?? "agnes-2.0-flash", // 对话模型名称
    allowMockAI: (process.env.ALLOW_MOCK_AI ?? "true") === "true" // 无 Key 时是否允许本地模拟回复
  },

  rag: {
    embeddingProvider: process.env.EMBEDDING_PROVIDER ?? "local-hash", // 向量 provider：local-hash 或 qwen 等
    embeddingApiKey: process.env.DASHSCOPE_API_KEY ?? process.env.QWEN_API_KEY ?? "", // 通义千问 embedding Key
    embeddingBaseUrl: process.env.EMBEDDING_BASE_URL ?? "https://dashscope.aliyuncs.com/compatible-mode/v1", // embedding API 地址
    embeddingModel: process.env.EMBEDDING_MODEL ?? "text-embedding-v4", // embedding 模型名
    embeddingBatchSize: numberFromEnv("EMBEDDING_BATCH_SIZE", 10), // 批量 embedding 每批条数
    vectorDim: numberFromEnv("VECTOR_DIM", 512), // 向量维度
    chunkSize: numberFromEnv("CHUNK_SIZE", 700), // 文本切片最大字符数
    chunkOverlap: numberFromEnv("CHUNK_OVERLAP", 120), // 相邻切片重叠字符数
    topK: numberFromEnv("TOP_K", 5), // 检索时返回的最相关片段数量
    similarityThreshold: numberFromEnv("SIMILARITY_THRESHOLD", 0.6),
    rerankCandidateMultiplier: numberFromEnv("RERANK_CANDIDATE_MULTIPLIER", 3)
  },

  database: {
    provider: process.env.VECTOR_STORE_PROVIDER ?? "json",
    url: process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/ai_customer_service"
  },

  auth: {
    username: process.env.ADMIN_USERNAME ?? "admin",
    password: process.env.ADMIN_PASSWORD ?? "admin123",
    tokenSecret: process.env.AUTH_TOKEN_SECRET ?? "development-secret-change-me",
    tokenTtlHours: numberFromEnv("AUTH_TOKEN_TTL_HOURS", 12)
  },

  channels: {
    wecomWebhookUrl: process.env.WECOM_WEBHOOK_URL ?? process.env.WECHAT_WEBHOOK_URL ?? "",
    openClawBaseUrl: process.env.OPENCLAW_BASE_URL ?? "",
    openClawApiKey: process.env.OPENCLAW_API_KEY ?? "",
    ticketSystemUrl: process.env.TICKET_SYSTEM_URL ?? "",
    ticketSystemApiKey: process.env.TICKET_SYSTEM_API_KEY ?? ""
  },

  paths: {
    serverRoot, // apps/server 根路径
    uploadsDir: path.resolve(serverRoot, "uploads"), // multer 临时上传目录
    dataDir: path.resolve(serverRoot, "data"), // 持久化数据目录
    vectorStoreFile: path.resolve(serverRoot, "data", "vector-store.json"), // 向量库 JSON 文件路径
    appDataFile: path.resolve(serverRoot, "data", "app-data.json")
  }
};
