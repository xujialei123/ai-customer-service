import { config } from "../config.js";
import { customerServiceSystemPrompt, buildRagUserPrompt } from "../prompts/customerServicePrompt.js";
import { knowledgeStore } from "../rag/knowledgeStore.js";
import { appDataStore } from "./appDataStore.js";

export async function prepareRag(question: string, topK = config.rag.topK) {
  const results = await knowledgeStore.search(question, topK);
  const hit = Boolean(results.length && results[0].score >= config.rag.similarityThreshold);
  const accepted = hit ? results : [];
  const references = accepted.map((item) => ({
    sourceName: item.chunk.sourceName,
    content: item.chunk.content,
    score: Number(item.score.toFixed(4))
  }));
  const contextBlocks = references.map((item) => ({ ...item }));
  const scripts = appDataStore.listReplyScripts().filter((item) => item.enabled);
  const scriptPrompt = scripts.length
    ? `\n\n可参考的客服话术：\n${scripts.map((item) => `- ${item.title}：${item.content}`).join("\n")}`
    : "";
  const messages = [
    { role: "system" as const, content: customerServiceSystemPrompt + scriptPrompt },
    { role: "user" as const, content: buildRagUserPrompt({ question, contextBlocks }) }
  ];
  return {
    messages,
    references,
    hit,
    handoffRequired: !hit,
    handoffReason: !hit ? `最高相似度低于阈值 ${config.rag.similarityThreshold}` : undefined,
    fallbackAnswer: "当前知识库没有找到足够可靠的答案，我已为您转接人工客服确认。"
  };
}
