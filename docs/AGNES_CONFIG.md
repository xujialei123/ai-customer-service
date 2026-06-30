# Agnes / Agenes 接入说明

用户这里说的是 `agenes`，项目里我按目前公开文档里更常见的 `Agnes` 命名写了配置。

## 1. 环境变量

在根目录 `.env` 里配置：

```env
AGNES_API_KEY=你的_key
AGNES_BASE_URL=https://apihub.agnes-ai.com/v1
AGNES_MODEL=agnes-2.0-flash
```

## 2. 调用方式

后端文件：

```txt
apps/server/src/ai/agnesClient.ts
```

它会请求：

```txt
POST {AGNES_BASE_URL}/chat/completions
```

请求体是 OpenAI Chat Completions 风格：

```json
{
  "model": "agnes-2.0-flash",
  "messages": [
    { "role": "system", "content": "你是客服助手" },
    { "role": "user", "content": "用户问题" }
  ],
  "temperature": 0.2
}
```

## 3. 如果你的服务商不是 Agnes 官方

只要它兼容 OpenAI `/chat/completions`，你只需要改：

```env
AGNES_BASE_URL=你的服务商baseUrl
AGNES_MODEL=你的模型名
AGNES_API_KEY=你的key
```

代码不用改。

## 4. Embedding 怎么办？

本项目默认本地生成向量，不调用 Agnes embedding 接口。

如果后续你的 Agnes / Agenes 账号提供 embedding 模型，可以新增一个文件：

```txt
apps/server/src/rag/agnesEmbedding.ts
```

然后在 `vectorStore.ts` 里把 `embedText()` 替换成你的远程 embedding 调用即可。
