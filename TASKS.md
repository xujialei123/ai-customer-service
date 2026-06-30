# TASKS.md

这里是后续学习和升级任务。你可以按顺序让 Codex 一项一项做。

## 第一阶段：跑通 MVP

- [x] 安装依赖：`npm install`
- [x] 复制 `.env.example` 为 `.env`
- [x] 配置 `AGNES_API_KEY`
- [x] 启动：`npm run dev`
- [x] 上传知识库示例文档
- [x] 测试退款相关问题
- [x] 查看返回的 `references`

## 第二阶段：增强知识库

- [x] 给知识库列表增加搜索功能
- [x] 给知识库文档增加详情页，展示每个 chunk
- [x] 上传后显示切片预览
- [x] 支持批量上传多个文件
- [x] 支持手动编辑知识片段

## 第三阶段：增强 RAG

- [x] 增加相似度阈值，低于阈值提示转人工
- [x] 增加 rerank 步骤，提高检索质量
- [x] 增加问答日志，保存用户问题、检索片段、AI 回复
- [x] 增加知识库命中率统计
- [x] 把 local hash embedding 替换成真实 embedding 模型

## 第四阶段：数据库升级

- [x] 增加 PostgreSQL
- [x] 安装并配置 pgvector
- [x] 把 `vector-store.json` 迁移到数据库
- [x] 增加数据库 migration
- [x] 增加 Docker Compose 数据库服务

## 第五阶段：客服产品化

- [x] 增加后台登录
- [x] 增加客服话术配置
- [x] 增加转人工状态
- [x] 增加会话列表
- [x] 增加客户信息栏
- [x] 增加满意度反馈

## 第六阶段：平台接入

- [x] 接入企业微信机器人 Webhook（待填真实 URL 联调）
- [x] 接入网页客服浮窗
- [x] 接入 OpenClaw 中转服务（待填 Gateway 地址和 Token 联调）
- [x] 接入工单系统（含本地工单，外部系统待填地址联调）
- [x] 增加多渠道消息统一入口
