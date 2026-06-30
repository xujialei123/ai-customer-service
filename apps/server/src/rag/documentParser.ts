/**
 * 文档解析模块。
 * 将用户上传的各种格式文件统一解析为纯文本，供切片和向量化使用。
 */
import fs from "node:fs/promises";
import path from "node:path";

/** 解析结果：文件名、类型、纯文本内容 */
export interface ParsedDocument {
  filename: string; // 原始文件名
  type: string; // 文件类型标识（扩展名去掉点）
  text: string; // 提取出的纯文本
}

/**
 * 把用户上传的文件解析成纯文本。
 *
 * RAG 的第一步一定是“拿到可检索文本”。
 * 不同文件格式的解析方式不同：
 * - txt/md/csv/json：直接读文本
 * - pdf：用 pdf-parse
 * - docx：用 mammoth
 * - xlsx：用 read-excel-file 读取工作表
 */
export async function parseDocument(filePath: string, originalName: string): Promise<ParsedDocument> {
  const ext = path.extname(originalName).toLowerCase(); // 取小写扩展名

  // 纯文本类：直接 UTF-8 读取
  if ([".txt", ".md", ".csv", ".json"].includes(ext)) {
    const text = await fs.readFile(filePath, "utf-8");
    return { filename: originalName, type: ext.slice(1), text }; // type 去掉 leading "."
  }

  // PDF：动态 import pdf-parse，避免未使用时加载
  if (ext === ".pdf") {
    const buffer = await fs.readFile(filePath); // PDF 需二进制读
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);
    return { filename: originalName, type: "pdf", text: result.text ?? "" };
  }

  // Word docx：mammoth 提取 raw text
  if (ext === ".docx") {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    return { filename: originalName, type: "docx", text: result.value ?? "" };
  }

  // Excel：逐个读取工作表，并转成便于检索的行文本。
  if (ext === ".xlsx") {
    const excel = await import("read-excel-file/node");
    const sheets = await excel.default(filePath);
    const texts: string[] = [];

    for (const sheet of sheets) {
      const text = sheet.data
        .map((row) => row.map((cell) => cell instanceof Date ? cell.toISOString() : String(cell ?? "")).join(" | "))
        .join("\n");
      texts.push(`【Sheet: ${sheet.sheet}】\n${text}`);
    }

    return { filename: originalName, type: ext.slice(1), text: texts.join("\n\n") };
  }

  throw new Error(`暂不支持该文件类型：${ext}。请上传 txt、md、csv、json、pdf、docx、xlsx。`);
}
