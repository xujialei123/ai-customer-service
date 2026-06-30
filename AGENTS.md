# AGENTS.md

这个项目是学习型 AI 客服知识库 MVP。后续如果用 Codex / OpenClaw / 其他 Agent 自动改代码，请遵守下面规则。

## 项目目标

实现一个可学习、可扩展的 AI 客服 RAG 系统：

```txt
上传知识库 -> 文档解析 -> 文本切片 -> 向量化 -> 检索 -> 调用 Agnes/Agenes -> 返回客服答案
```

## 技术栈

- 前端：Vue3 + Vite + TypeScript
- 后端：Node.js + Express + TypeScript
- AI 接入：Agnes/Agenes OpenAI-compatible `/chat/completions`
- 向量检索：当前为本地 JSON + local hash embedding
- 后续可升级：PostgreSQL + pgvector / Qdrant / Milvus

## 编码要求

1. 所有文件必须使用 UTF-8 编码。
2. 不要生成 GBK、ANSI 编码文件，避免 Windows 中文乱码。
3. 代码注释优先使用中文，关键业务逻辑必须写注释。
4. 不要删除现有中文注释，除非注释明显错误。
5. TypeScript 尽量保持严格类型，不要大量使用 `any`。
6. 新增接口需要在 README 或 docs 中补充说明。
7. 修改 RAG 流程时，必须确保以下链路还能跑通：上传 -> 切片 -> 向量化 -> 检索 -> 问答。

## 不要做的事

1. 不要把 API Key 写死到代码里。
2. 不要把 `.env` 提交到仓库。
3. 不要把上传文件永久保存到 uploads 目录，除非明确要做文件管理功能。
4. 不要把生产环境向量库继续做成单个 JSON 文件。
5. 不要在前端直接调用 Agnes/Agenes API，避免 Key 泄露。

## 推荐改动方式

每次改动优先小步提交：

```txt
1. 先改后端服务层
2. 再改 API 路由
3. 再改前端页面
4. 最后补文档
```

## 测试重点

每次改完至少手动测试：

```txt
1. npm run dev 是否能启动
2. /api/health 是否正常
3. 能否上传 sample-knowledge/退款规则.md
4. /api/knowledge 是否能看到文档和 chunk 数
5. /api/chat 是否能返回 answer 和 references
6. 前端页面是否能上传、列表刷新、聊天
```
