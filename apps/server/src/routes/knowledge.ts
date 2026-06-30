/**
 * 知识库管理路由。
 * 提供：列表查询、批量上传、文档详情、切片编辑和文档删除。
 */
import fs from "node:fs/promises"; // 异步文件操作，用于删除临时上传文件
import express from "express";
import multer from "multer"; // 处理 multipart/form-data 文件上传
import { config } from "../config.js";
import { parseDocument } from "../rag/documentParser.js"; // 多格式文档解析为纯文本
import { splitTextIntoChunks } from "../rag/textSplitter.js"; // 长文本切片
import { knowledgeStore } from "../rag/knowledgeStore.js"; // 可切换 JSON / pgvector 的知识存储
import { requireAdmin } from "../middleware/auth.js";

export const knowledgeRouter = express.Router(); // 挂载在 /api/knowledge
knowledgeRouter.use(requireAdmin);

// 配置 multer：文件先存到 uploads 临时目录
const upload = multer({
  dest: config.paths.uploadsDir, // 上传目标目录
  limits: {
    // MVP 默认限制 20MB，防止误传超大文件。
    fileSize: 20 * 1024 * 1024 // 20MB 字节数
  }
});

/** GET /api/knowledge — 返回文档列表、切片列表和统计信息 */
knowledgeRouter.get("/", async (req, res, next) => {
  try {
  const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const query = rawQuery.toLocaleLowerCase();
  const allDocuments = await knowledgeStore.listDocuments();
  const allChunks = await knowledgeStore.listChunks();

  const metadataMatches = new Set(
    allDocuments
      .filter((document) =>
        [document.name, document.type].some((value) => value.toLocaleLowerCase().includes(query))
      )
      .map((document) => document.id)
  );
  const contentMatches = query
    ? allChunks.filter((chunk) => chunk.content.toLocaleLowerCase().includes(query))
    : allChunks;
  const matchedDocumentIds = new Set([
    ...metadataMatches,
    ...contentMatches.map((chunk) => chunk.documentId)
  ]);

  const documents = query
    ? allDocuments.filter((document) => matchedDocumentIds.has(document.id))
    : allDocuments;
  const chunks = query
    ? allChunks.filter(
        (chunk) => metadataMatches.has(chunk.documentId) || chunk.content.toLocaleLowerCase().includes(query)
      )
    : allChunks;

  res.json({
    documents,
    chunks,
    stats: await knowledgeStore.getStats(),
    search: {
      query: rawQuery,
      documentCount: documents.length,
      chunkCount: chunks.length
    }
  });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/knowledge/upload — 上传知识库文档。
 *
 * 完整流程：
 * 1. multer 接收文件。
 * 2. parseDocument 解析成纯文本。
 * 3. splitTextIntoChunks 文本切片。
 * 4. vectorStore.addDocument 生成向量并保存。
 */
knowledgeRouter.post(
  "/upload",
  upload.fields([
    { name: "files", maxCount: 10 },
    { name: "file", maxCount: 1 }
  ]),
  async (req, res, next) => {
    const fields = req.files as Record<string, Express.Multer.File[]> | undefined;
    const files = [...(fields?.files ?? []), ...(fields?.file ?? [])];

    if (!files.length) {
      res.status(400).json({ error: "请上传 files 字段，最多 10 个文件" });
      return;
    }

    if (files.length > 10) {
      await Promise.all(files.map((file) => fs.rm(file.path, { force: true }).catch(() => undefined)));
      res.status(400).json({ error: "单次最多上传 10 个文件" });
      return;
    }

    const uploaded = [];
    const failed: Array<{ name: string; error: string }> = [];

    try {
      // 顺序处理可避免一次上传触发过多并发 embedding 请求。
      for (const file of files) {
        try {
          const parsed = await parseDocument(file.path, file.originalname);
          const textChunks = splitTextIntoChunks(parsed.text);
          if (!textChunks.length) throw new Error("文档没有解析出有效文本");

          const document = await knowledgeStore.addDocument({
            name: parsed.filename,
            type: parsed.type,
            chunks: textChunks
          });
          uploaded.push({
            document,
            chunks: await knowledgeStore.listChunks(document.id)
          });
        } catch (error) {
          failed.push({
            name: file.originalname,
            error: error instanceof Error ? error.message : String(error)
          });
        } finally {
          await fs.rm(file.path, { force: true }).catch(() => undefined);
        }
      }

      if (!uploaded.length) {
        res.status(400).json({ error: "所有文件均上传失败", failed });
        return;
      }

      const chunkCount = uploaded.reduce((total, item) => total + item.document.chunkCount, 0);
      res.json({
        uploaded,
        failed,
        // 保留单文件响应字段，兼容已有调用方。
        document: uploaded.length === 1 ? uploaded[0].document : undefined,
        chunks: uploaded.length === 1 ? uploaded[0].chunks : undefined,
        message: `成功上传 ${uploaded.length} 个文件，生成 ${chunkCount} 个知识片段。${failed.length ? ` ${failed.length} 个文件失败。` : ""}`
      });
    } catch (error) {
      next(error);
    }
  }
);

/** GET /api/knowledge/:documentId — 返回文档详情及全部切片。 */
knowledgeRouter.get("/:documentId", async (req, res, next) => {
  try {
  const document = await knowledgeStore.getDocument(req.params.documentId);
  if (!document) {
    res.status(404).json({ error: "文档不存在" });
    return;
  }
  res.json({ document, chunks: await knowledgeStore.listChunks(document.id) });
  } catch (error) {
    next(error);
  }
});

/** PATCH /api/knowledge/chunks/:chunkId — 编辑切片并重新向量化。 */
knowledgeRouter.patch("/chunks/:chunkId", async (req, res, next) => {
  const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
  if (!content) {
    res.status(400).json({ error: "切片内容不能为空" });
    return;
  }

  try {
    const chunk = await knowledgeStore.updateChunk(req.params.chunkId, content);
    if (!chunk) {
      res.status(404).json({ error: "知识切片不存在" });
      return;
    }
    res.json({ chunk, message: "切片已更新并重新生成向量。" });
  } catch (error) {
    next(error);
  }
});

/** DELETE /api/knowledge/:documentId — 删除指定文档及其所有切片 */
knowledgeRouter.delete("/:documentId", async (req, res, next) => {
  try {
  const deleted = await knowledgeStore.deleteDocument(req.params.documentId);
  if (!deleted) {
    res.status(404).json({ error: "文档不存在" });
    return;
  }
  res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});
