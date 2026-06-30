import type { SearchResult } from "../types.js";

/** 使用向量分数 + 关键词覆盖率做轻量 rerank，不额外调用模型。 */
export function rerankSearchResults(query: string, candidates: SearchResult[], topK: number) {
  const queryTokens = tokenize(query);

  return candidates
    .map((item) => {
      const contentTokens = tokenize(item.chunk.content);
      const overlap = queryTokens.size
        ? [...queryTokens].filter((token) => contentTokens.has(token)).length / queryTokens.size
        : 0;
      return {
        ...item,
        score: item.score * 0.85 + overlap * 0.15
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function tokenize(text: string) {
  const normalized = text.toLocaleLowerCase();
  return new Set(normalized.match(/[\p{Script=Han}]|[\p{L}\p{N}]{2,}/gu) ?? []);
}
