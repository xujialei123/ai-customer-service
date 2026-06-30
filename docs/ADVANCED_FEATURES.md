# 完整阶段功能说明

## 启动

```bash
docker compose up -d postgres
npm run db:migrate -w apps/server
npm run db:import-json -w apps/server
npm run dev
```

管理后台默认账号为 `admin / admin123`。正式部署前必须修改 `ADMIN_PASSWORD` 和 `AUTH_TOKEN_SECRET`。

## RAG

- `SIMILARITY_THRESHOLD=0.6`：最高 rerank 分数低于阈值时自动转人工。
- rerank 使用 embedding 相似度与关键词覆盖率组合排序。
- 每次问答保存问题、引用、回答、命中状态和转人工状态。
- 后台“统计与配置”显示命中率、未命中数和转人工数。
- 当前真实 embedding 使用 DashScope `text-embedding-v4`；local-hash 仅保留作学习对比。

## PostgreSQL / pgvector

- `VECTOR_STORE_PROVIDER=json`：使用本地 JSON，适合零依赖学习。
- `VECTOR_STORE_PROVIDER=postgres`：使用 PostgreSQL + pgvector。
- migration 位于 `apps/server/migrations`。
- `db:import-json` 可重复执行，使用主键冲突保护，不会重复导入。

## 客服工作台

- 登录：`POST /api/auth/login`
- 会话列表：`GET /api/admin/conversations`
- 客户资料：`PATCH /api/admin/conversations/:id/customer`
- 转人工：`PATCH /api/admin/conversations/:id/handoff`
- 话术：`GET/POST /api/admin/reply-scripts`
- 满意度：`POST /api/conversations/:id/satisfaction`

除登录和满意度外，后台接口需要 `Authorization: Bearer <token>`。

## 多渠道

统一入口：

```http
POST /api/channels/messages
Content-Type: application/json

{
  "channel": "web",
  "externalUserId": "customer-001",
  "message": "退款规则是什么？"
}
```

- 企业微信：配置 `WECOM_WEBHOOK_URL`，入口为 `/api/channels/wecom/webhook`。
- OpenClaw：配置 `OPENCLAW_BASE_URL` 与 `OPENCLAW_API_KEY`，使用 Gateway `/v1/responses`。
- 工单：未配置外部系统时保存本地工单；配置 `TICKET_SYSTEM_URL` 后同步 POST。
- 可嵌入网页浮窗：

```html
<script src="http://localhost:5173/customer-widget.js" data-api-base="http://localhost:3001"></script>
```

## 外部联调仍需提供

1. 企业微信群机器人 Webhook URL。
2. OpenClaw Gateway 地址及 Token，并在 Gateway 开启 Responses HTTP endpoint。
3. 外部工单系统创建工单的 URL、API Key 和字段规范；当前按通用 JSON POST。
