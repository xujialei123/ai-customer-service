/**
 * pdf-parse 库的 TypeScript 类型声明。
 * 该库无官方 @types，此处补充模块声明以便 TS 编译通过。
 */
declare module "pdf-parse" {
  /** pdf-parse 解析结果 */
  interface PdfParseResult {
    text: string; // 提取的全文
    numpages?: number; // 页数
    info?: Record<string, unknown>; // PDF 元信息
    metadata?: unknown;
    version?: string;
  }

  /** 从 Buffer 解析 PDF，返回 Promise */
  function pdfParse(dataBuffer: Buffer): Promise<PdfParseResult>;
  export default pdfParse;
}
