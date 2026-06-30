/**
 * 服务端入口文件。
 * 负责：创建 Express 应用、挂载中间件、注册路由、启动 HTTP 服务。
 */
import fs from "node:fs"; // Node.js 文件系统模块，用于创建目录
import express from "express"; // Web 框架
import cors from "cors"; // 跨域中间件，允许前端 dev server 访问 API
import { config } from "./config.js"; // 全局配置（端口、Agnes、RAG 等）
import { knowledgeRouter } from "./routes/knowledge.js"; // 知识库上传/列表/删除路由
import { chatRouter } from "./routes/chat.js"; // 客服聊天（普通 + 流式）路由
import { adminRouter, authRouter, satisfactionRouter } from "./routes/admin.js";
import { channelsRouter } from "./routes/channels.js";

// 确保数据目录和上传目录存在。
// 这样第一次启动项目时不会因为缺少目录报错。
fs.mkdirSync(config.paths.uploadsDir, { recursive: true }); // 创建 uploads 临时上传目录
fs.mkdirSync(config.paths.dataDir, { recursive: true }); // 创建 data 持久化数据目录

const app = express(); // 创建 Express 应用实例

app.use(cors()); // 允许所有来源跨域（MVP 开发环境简化配置）
app.use(express.json({ limit: "2mb" })); // 解析 JSON 请求体，限制 2MB 防止过大 payload

// 健康检查接口，用于确认服务是否正常运行
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true, // 服务状态正常
    message: "AI Customer Service MVP server is running",
    provider: "Agnes/Agenes OpenAI-compatible chat completions", // 当前使用的 LLM 接口类型
    model: config.agnes.model // 当前配置的对话模型名称
  });
});

app.use("/api/knowledge", knowledgeRouter); // 挂载知识库相关 API
app.use("/api/chat", chatRouter); // 挂载聊天相关 API
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/conversations", satisfactionRouter);
app.use("/api/channels", channelsRouter);

// 全局错误处理中间件：捕获路由中 next(error) 抛出的异常
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[server error]", err); // 服务端日志记录完整错误
  res.status(500).json({
    error: "服务器内部错误", // 返回给前端的友好提示
    detail: err instanceof Error ? err.message : String(err) // 具体错误信息，便于调试
  });
});

// 监听配置的端口，启动 HTTP 服务
app.listen(config.port, () => {
  console.log(`Server started: http://localhost:${config.port}`);
  console.log(`Agnes model: ${config.agnes.model}`);
});
