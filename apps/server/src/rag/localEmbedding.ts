/**
 * 本地 Hash Embedding 实现。
 * 无需外部 API，通过 token hash 映射到固定维度向量，适合 MVP 学习 RAG 流程。
 */
import { config } from "../config.js";

/**
 * 本地 hash embedding。
 *
 * 这不是高质量语义 embedding，但非常适合学习：
 * - 不需要外部 API
 * - 不需要数据库
 * - 能看到“文本 -> 向量 -> 相似度检索”的完整流程
 *
 * 基本思路：
 * 1. 把文本拆成 token。
 * 2. 每个 token 通过 hash 映射到固定维度数组中的一个位置。
 * 3. 对向量做归一化，方便后续用余弦相似度比较。
 */
export function embedText(text: string, dim = config.rag.vectorDim): number[] {
  const vector = new Array(dim).fill(0) as number[]; // 初始化零向量
  const tokens = tokenize(text); // 分词

  for (const token of tokens) {
    const hash = hashString(token); // FNV-1a 风格 hash
    const index = Math.abs(hash) % dim; // 映射到 [0, dim) 维度索引
    const sign = hash % 2 === 0 ? 1 : -1; // 正负号增加区分度

    // 简单词频权重。生产环境可替换成真正 embedding 模型。
    vector[index] += sign * 1;
  }

  return normalizeVector(vector); // L2 归一化
}

/**
 * 余弦相似度：两个向量越接近，分数越高。
 *
 * 因为 embedText 已经做过归一化，这里点积基本等价于 cosine similarity。
 */
export function cosineSimilarity(a: number[], b: number[]) {
  const len = Math.min(a.length, b.length); // 取较短长度，防止维度不一致
  let sum = 0;
  for (let i = 0; i < len; i += 1) {
    sum += a[i] * b[i]; // 点积
  }
  return sum;
}

/** L2 归一化：向量除以其模长 */
function normalizeVector(vector: number[]) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)); // 欧几里得范数
  if (!norm) return vector; // 零向量不归一化
  return vector.map((value) => value / norm);
}

/** 简易分词：中文单字/双字 + 英文单词 */
function tokenize(text: string) {
  const lower = text.toLowerCase(); // 统一小写
  const tokens: string[] = [];

  // 中文按单字 + 双字切一部分；英文按单词切。
  // 这是 MVP 简化写法，真实 embedding 不需要你手写 tokenizer。
  const matches = lower.match(/[\p{Script=Han}]|[a-z0-9_]+/gu) ?? []; // Unicode 中文或英数字

  for (let i = 0; i < matches.length; i += 1) {
    const current = matches[i];
    tokens.push(current); // 单字/单词 token

    const next = matches[i + 1];
    // 相邻两个汉字再组成 bigram，增强中文局部语义
    if (current && next && /[\p{Script=Han}]/u.test(current) && /[\p{Script=Han}]/u.test(next)) {
      tokens.push(current + next);
    }
  }

  return tokens;
}

/** FNV-1a 32 位 hash，将字符串映射为整数 */
function hashString(input: string) {
  let hash = 2166136261; // FNV offset basis
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i); // XOR 当前字符
    hash = Math.imul(hash, 16777619); // 乘以 FNV prime
  }
  return hash | 0; // 转为 32 位有符号整数
}
