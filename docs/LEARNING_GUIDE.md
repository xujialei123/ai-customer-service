# 学习指南：从 0 看懂这个 AI 客服 MVP

## 1. 什么是 RAG？

RAG 全称是 Retrieval-Augmented Generation，中文一般叫“检索增强生成”。

通俗理解：

```txt
大模型本身不知道你的公司资料
所以先从你的知识库里检索相关内容
然后把这些内容一起发给大模型
让大模型基于资料回答
```

这样可以解决两个问题：

1. AI 不知道你公司的内部资料。
2. AI 容易胡说，需要用知识库内容约束回答。

## 2. 本项目的 RAG 流程

### 上传阶段

```txt
用户上传文件
  ↓
后端保存临时文件
  ↓
documentParser 解析成纯文本
  ↓
textSplitter 切成多个 chunk
  ↓
localEmbedding 给每个 chunk 生成向量
  ↓
vectorStore 保存到 JSON 文件
```

### 问答阶段

```txt
用户输入问题
  ↓
把问题也转成向量
  ↓
和知识库 chunk 的向量做余弦相似度
  ↓
取最相似的 topK 个 chunk
  ↓
组装 Prompt
  ↓
调用 Agnes / Agenes AI
  ↓
返回答案和引用来源
```

## 3. 为什么默认用 local-hash embedding？

因为你现在的第一目标是学习完整流程，而不是一开始就被模型、费用、网络、Key 卡住。

`local-hash embedding` 的特点：

- 优点：不用 API Key、速度快、适合学习。
- 缺点：语义理解弱，比如“退钱”和“退款”不一定能稳定匹配。

上线时建议换成真正 embedding 模型。

## 4. 最值得重点看的代码

### textSplitter.ts

学习点：

- 为什么不能把整篇文档直接塞给 AI？
- chunk size 是什么？
- overlap 是什么？

### localEmbedding.ts

学习点：

- 文本怎么变成数字数组？
- 为什么要归一化？
- 为什么相似文本向量更接近？

### vectorStore.ts

学习点：

- 向量怎么保存？
- 余弦相似度怎么算？
- topK 检索怎么实现？

### chat.ts

学习点：

- RAG 问答是怎么串起来的？
- 如何把检索结果放进 prompt？
- 如何让 AI 不要乱答？

## 5. 后续升级方向

你可以按这个顺序升级：

```txt
第一版：本地 JSON 向量库
第二版：PostgreSQL + pgvector
第三版：接入真实 embedding API
第四版：后台问答日志
第五版：低置信度转人工
第六版：接入企微机器人 / 网页客服 / OpenClaw
```
