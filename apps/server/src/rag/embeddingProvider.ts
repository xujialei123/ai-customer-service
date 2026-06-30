/**
 * Embedding 统一入口。
 * 根据 config.rag.embeddingProvider 路由到 Qwen API 或本地 hash embedding。
 */
import { config } from "../config.js";
import { embedText as embedTextLocal, cosineSimilarity } from "./localEmbedding.js";
import { embedTextsWithQwen } from "./qwenEmbedding.js";

export { cosineSimilarity }; //  re-export 余弦相似度，供 vectorStore 使用

/** 单条文本转向量（内部调用 embedTexts） */
export async function embedText(text: string): Promise<number[]> {
  const [vector] = await embedTexts([text]); // 包装批量接口
  return vector;
}

/**
 * 批量文本转向量。
 * provider 为 qwen/dashscope 等时走通义 API，否则走本地 hash。
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (isQwenProvider(config.rag.embeddingProvider)) {
    return embedTextsWithQwen(texts); // 调用 DashScope embedding API
  }

  return texts.map((text) => embedTextLocal(text)); // 本地 hash，无需外部 API
}

/** 判断 provider 字符串是否表示通义/阿里云 embedding */
function isQwenProvider(provider: string) {
  return ["qwen", "dashscope", "aliyun", "alibaba"].includes(provider.toLowerCase());
}
