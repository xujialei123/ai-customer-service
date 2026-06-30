/**
 * 文本切片模块。
 * 将长文档切分为适合检索和 embedding 的 chunk，支持 overlap 重叠。
 */
import { config } from "../config.js";

/** 切片结果：正文 + 在文档内的序号 */
export interface TextChunk {
  content: string;
  chunkIndex: number;
}

/**
 * 把长文本切成多个 chunk。
 *
 * 为什么要切片？
 * - 文档可能非常长，不能整篇都塞进模型上下文。
 * - 检索时需要找到最相关的小片段。
 * - chunk 太大：检索不精准。
 * - chunk 太小：上下文不完整。
 *
 * overlap 的作用：
 * - 相邻 chunk 保留一部分重叠文本，避免一句话被切断后语义丢失。
 */
export function splitTextIntoChunks(
  rawText: string,
  options: { chunkSize?: number; overlap?: number } = {}
): TextChunk[] {
  const chunkSize = options.chunkSize ?? config.rag.chunkSize; // 单 chunk 最大字符数
  const overlap = options.overlap ?? config.rag.chunkOverlap; // 相邻 chunk 重叠字符数

  const text = normalizeText(rawText); // 清洗空白与换行
  if (!text) return []; // 空文本无切片

  // 优先按段落切，能保留较自然的语义边界。
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean); // 双换行分段
  const chunks: string[] = [];
  let current = ""; // 当前正在累积的 chunk 缓冲

  for (const paragraph of paragraphs) {
    if (paragraph.length > chunkSize) {
      // 段落本身太长，就用滑动窗口硬切。
      if (current) {
        chunks.push(current); // 先 flush 缓冲
        current = "";
      }
      chunks.push(...splitLongParagraph(paragraph, chunkSize, overlap)); // 滑动窗口切超长段
      continue;
    }

    const next = current ? `${current}\n\n${paragraph}` : paragraph; // 尝试合并到当前 chunk
    if (next.length <= chunkSize) {
      current = next; // 未超限，继续累积
    } else {
      if (current) chunks.push(current); // 超限则保存当前 chunk
      current = paragraph; // 新 chunk 从当前段落开始
    }
  }

  if (current) chunks.push(current); // 处理最后一个缓冲

  // 给普通段落切出来的 chunk 加 overlap。
  const withOverlap = chunks.map((chunk, index) => {
    if (index === 0 || overlap <= 0) return chunk; // 第一个 chunk 无需前缀重叠
    const previous = chunks[index - 1] ?? "";
    const prefix = previous.slice(Math.max(0, previous.length - overlap)); // 取上一 chunk 尾部 overlap 字符
    return `${prefix}\n${chunk}`.trim();
  });

  return withOverlap.map((content, chunkIndex) => ({ content, chunkIndex })); // 附加序号
}

/** 规范化文本：统一换行、压缩空白 */
function normalizeText(text: string) {
  return text
    .replace(/\r\n/g, "\n") // Windows 换行 → Unix
    .replace(/\t/g, " ") // Tab → 空格
    .replace(/[ \u00A0]+/g, " ") // 连续空格/不间断空格 → 单空格
    .replace(/\n{3,}/g, "\n\n") // 三个以上换行 → 双换行
    .trim();
}

/** 对超长单段使用滑动窗口切分 */
function splitLongParagraph(paragraph: string, chunkSize: number, overlap: number) {
  const chunks: string[] = [];
  let start = 0; // 窗口起始位置

  while (start < paragraph.length) {
    const end = Math.min(start + chunkSize, paragraph.length); // 窗口结束，不超过段落长度
    chunks.push(paragraph.slice(start, end));

    if (end >= paragraph.length) break; // 已到段落末尾
    start = Math.max(0, end - overlap); // 下一窗口起点回退 overlap，形成重叠
  }

  return chunks;
}
