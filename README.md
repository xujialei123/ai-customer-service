# ai-customer-service-mvp

> 第三至第六阶段（RAG 增强、pgvector、客服工作台、多渠道接入）见 [docs/ADVANCED_FEATURES.md](docs/ADVANCED_FEATURES.md)。

这是一个**学习型 AI 客服知识库 MVP**，核心目标是让你看懂并跑通：

```txt
上传知识库文档
  ↓
解析文档文本
  ↓
文本切片 chunk
  ↓
生成向量 embedding
  ↓
保存到本地向量库 JSON
  ↓
用户提问
  ↓
相似度检索 topK
  ↓
把检索结果作为上下文交给 Agnes / Agenes AI
  ↓
返回客服答案 + 引用来源
```

## 1. 项目功能

- 知识库上传：支持 `.txt`、`.md`、`.json`、`.csv`、`.pdf`、`.docx`、`.xlsx`。
- 向量拆分：上传后自动进行文本切片，并生成本地 hash 向量。
- RAG 检索：聊天时先从知识库里找相关片段，再让 AI 基于片段回答。
- Agnes / Agenes 接入：后端使用 OpenAI 兼容的 `/chat/completions` 接口。
- 前端页面：知识库上传、知识库列表、聊天测试窗口。
- 中文注释：关键逻辑都写了中文注释，方便你挨着学习。

> 说明：MVP 默认使用本地 hash embedding。它能帮你学习向量化和检索流程，但语义效果不如真正 embedding 模型。后续你只需要替换 `apps/server/src/rag/localEmbedding.ts` 或新增 embedding provider，就能换成真正的 embedding API。

## 2. 目录结构

```txt
ai-customer-service-mvp/
├─ apps/
│  ├─ server/              # Node.js + Express 后端
│  │  ├─ src/ai/           # Agnes/Agenes AI 调用
│  │  ├─ src/rag/          # 文档解析、切片、向量化、检索
│  │  ├─ src/routes/       # API 路由
│  │  ├─ data/             # 本地向量库 JSON，会自动生成
│  │  └─ uploads/          # 上传文件临时目录
│  └─ web/                 # Vue3 + Vite 前端
├─ docs/                   # 学习文档
├─ .env.example            # 环境变量示例
└─ package.json            # npm workspace 根配置
```

## 3. 启动方式

### 第一步：安装依赖

```bash
cd ai-customer-service-mvp
npm install
```

### 第二步：配置环境变量

复制 `.env.example` 为 `.env`：

```bash
copy .env.example .env
```

如果你用 PowerShell：

```powershell
Copy-Item .env.example .env
```

然后修改 `.env`：

```env
AGNES_API_KEY=你的_Agnes_API_Key
AGNES_BASE_URL=https://apihub.agnes-ai.com/v1
AGNES_MODEL=agnes-2.0-flash
ALLOW_MOCK_AI=true
```

如果你暂时没有 Key，可以保持 `ALLOW_MOCK_AI=true`，先跑通知识库上传和检索。

### 第三步：启动项目

```bash
npm run dev
```

默认地址：

- 前端：http://localhost:5173
- 后端：http://localhost:3001
- 健康检查：http://localhost:3001/api/health

## 4. 你应该按什么顺序学习代码

建议按这个顺序看：

```txt
1. apps/server/src/index.ts
   看 Express 服务如何启动。

2. apps/server/src/routes/knowledge.ts
   看上传接口如何接收文件。

3. apps/server/src/rag/documentParser.ts
   看文档如何被解析成纯文本。

4. apps/server/src/rag/textSplitter.ts
   看文本如何切片。

5. apps/server/src/rag/localEmbedding.ts
   看文本如何变成向量。

6. apps/server/src/rag/vectorStore.ts
   看向量如何保存、如何做相似度检索。

7. apps/server/src/routes/chat.ts
   看用户问题如何走 RAG 流程。

8. apps/server/src/ai/agnesClient.ts
   看 Agnes / Agenes 接口如何调用。

9. apps/web/src/components/*.vue
   看前端如何上传文件、发送聊天请求。
```

## 5. 常用接口

### 上传知识库

```http
POST /api/knowledge/upload
Content-Type: multipart/form-data
files: 文档文件（可重复，单次最多 10 个）
```

旧版单文件字段 `file` 仍然兼容。响应中的 `uploaded` 会返回每篇文档及其切片，可直接用于上传后预览。

### 获取知识库列表

```http
GET /api/knowledge
```

可通过 `q` 参数按文件名、文件类型或切片正文搜索：

```http
GET /api/knowledge?q=退款
```

### 获取文档详情

```http
GET /api/knowledge/:documentId
```

响应包含文档元信息、全部切片、API embedding 向量和 local-hash 对比向量。

### 编辑知识切片

```http
PATCH /api/knowledge/chunks/:chunkId
Content-Type: application/json

{
  "content": "更新后的知识内容"
}
```

保存正文时会通过当前 embedding provider 重新生成向量。

### 删除知识库文档

```http
DELETE /api/knowledge/:documentId
```

### 聊天问答

```http
POST /api/chat
Content-Type: application/json

{
  "message": "你们退款规则是什么？",
  "topK": 5
}
```

返回示例：

```json
{
  "answer": "根据知识库资料，退款规则是……",
  "references": [
    {
      "sourceName": "refund-policy.md",
      "content": "……",
      "score": 0.82
    }
  ]
}
```

## 6. 生产环境下一定要改的地方

这个项目是学习型 MVP，真正上线前建议改这些：

1. **向量库**：从 JSON 文件换成 PostgreSQL + pgvector、Qdrant、Milvus 或 Pinecone。
2. **Embedding**：从本地 hash embedding 换成真正的 embedding 模型。
3. **权限**：知识库上传接口要加登录鉴权。
4. **文件安全**：限制文件大小、扩展名、病毒扫描。
5. **日志**：保存用户问题、检索片段、AI 回复，方便优化知识库。
6. **人工转接**：低相似度时进入人工客服队列。
7. **敏感信息**：对手机号、身份证、地址等做脱敏。

## 7. Windows 中文乱码注意

项目文件全部使用 UTF-8。PowerShell 里如果看到中文乱码，可以先执行：

```powershell
chcp 65001
```

VS Code 右下角编码请选择 `UTF-8`。
