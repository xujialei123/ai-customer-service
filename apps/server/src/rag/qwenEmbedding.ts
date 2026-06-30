/**
 * 通义千问（DashScope）Embedding API 客户端。
 * 调用 OpenAI 兼容的 /embeddings 接口，支持批量与指定维度。
 */
import { config } from "../config.js";

/** DashScope embedding API 响应结构 */
interface EmbeddingResponse {
  data?: Array<{
    embedding?: number[]; // 单条文本的向量
    index?: number; // 在 batch 中的序号
  }>;
  error?: {
    message?: string;
  };
}

/**
 * 批量调用 Qwen embedding，自动按 batchSize 分批请求。
 * @param texts 待向量化的文本数组
 */
export async function embedTextsWithQwen(texts: string[]): Promise<number[][]> {
  if (!config.rag.embeddingApiKey) {
    throw new Error("Qwen embedding requires DASHSCOPE_API_KEY or QWEN_API_KEY in .env");
  }

  const batchSize = Math.max(1, Math.min(config.rag.embeddingBatchSize, 10)); // 限制在 1~10 之间
  const vectors: number[][] = [];

  // 分批请求，避免单次 payload 过大
  for (let start = 0; start < texts.length; start += batchSize) {
    const batch = texts.slice(start, start + batchSize);
    vectors.push(...(await requestEmbeddingBatch(batch)));
  }

  return vectors;
}

/** 发送单批 embedding 请求 */
async function requestEmbeddingBatch(input: string[]) {
  const baseUrl = config.rag.embeddingBaseUrl.replace(/\/+$/, ""); // 去掉末尾斜杠
  const response = await fetch(`${baseUrl}/embeddings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.rag.embeddingApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.rag.embeddingModel,
      input, // 字符串数组，一次可传多条
      dimensions: config.rag.vectorDim // 指定输出向量维度
    })
  });

  const payload = (await response.json().catch(() => ({}))) as EmbeddingResponse;

  if (!response.ok) {
    const message = payload.error?.message ?? response.statusText;
    throw new Error(`Qwen embedding request failed: ${response.status} ${message}`);
  }

  const data = payload.data ?? [];
  // 按 index 排序，确保与 input 顺序一致
  const vectors = data
    .slice()
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((item) => item.embedding);

  // 校验返回向量数量与输入一致
  if (vectors.length !== input.length || vectors.some((vector) => !Array.isArray(vector))) {
    throw new Error("Qwen embedding response did not include one vector per input text");
  }

  return vectors as number[][];
}
