/**
 * Agnes/Agenes 对话客户端。
 * 兼容 OpenAI Chat Completions API，支持非流式与流式调用，无 Key 时可 Mock。
 */
import { config } from "../config.js";
import type { ChatMessage } from "../types.js";

/** 调用 Agnes 时的可选参数 */
interface AgnesChatOptions {
  temperature?: number; // 采样温度，越低越稳定
}

/** OpenAI 兼容响应中的单条 choice（非流式用 message，流式用 delta） */
interface AgnesChatChoice {
  message?: {
    content?: string; // 完整回复内容
  };
  delta?: {
    content?: string; // 流式增量内容
  };
}

/** Agnes API 响应体结构 */
interface AgnesChatResponse {
  choices?: AgnesChatChoice[];
}

/**
 * 非流式对话：等待模型生成完整回复后一次性返回。
 * @param messages OpenAI 格式的消息数组
 * @param options 可选参数（如 temperature）
 */
export async function chatWithAgnes(messages: ChatMessage[], options: AgnesChatOptions = {}) {
  if (shouldUseMockAI()) {
    if (config.agnes.allowMockAI) {
      return mockAnswer(messages); // 无 Key 且允许 Mock 时返回本地模拟文本
    }
    throw new Error("缺少 AGNES_API_KEY，请在 .env 中配置。");
  }

  // 调用 OpenAI 兼容的 /chat/completions 接口
  const response = await fetch(`${chatBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.agnes.apiKey}` // Bearer Token 鉴权
    },
    body: JSON.stringify({
      model: config.agnes.model,
      messages,
      temperature: options.temperature ?? 0.2, // 客服场景默认低温度
      stream: false // 非流式
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Agnes API 请求失败：${response.status} ${text}`);
  }

  const data = (await response.json()) as AgnesChatResponse;
  const content = data.choices?.[0]?.message?.content; // 取第一条 choice 的回复

  if (!content) {
    throw new Error("Agnes API 返回结果中没有 choices[0].message.content。");
  }

  return content;
}

/**
 * 流式对话：通过 AsyncGenerator 逐块 yield 文本 delta。
 * @param messages OpenAI 格式的消息数组
 * @param options 可选参数
 */
export async function* streamChatWithAgnes(messages: ChatMessage[], options: AgnesChatOptions = {}) {
  if (shouldUseMockAI()) {
    if (config.agnes.allowMockAI) {
      yield* streamMockAnswer(mockAnswer(messages)); // Mock 模式逐字模拟流式输出
      return;
    }
    throw new Error("缺少 AGNES_API_KEY，请在 .env 中配置。");
  }

  const response = await fetch(`${chatBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.agnes.apiKey}`
    },
    body: JSON.stringify({
      model: config.agnes.model,
      messages,
      temperature: options.temperature ?? 0.2,
      stream: true // 开启 SSE 流式响应
    })
  });

  if (!response.ok || !response.body) {
    const text = await response.text();
    throw new Error(`Agnes API stream 请求失败：${response.status} ${text}`);
  }

  yield* parseOpenAIStream(response.body); // 解析 OpenAI SSE 格式并 yield delta
}

/** 判断是否应使用 Mock：Key 为空或为占位符 */
function shouldUseMockAI() {
  return !config.agnes.apiKey || config.agnes.apiKey.includes("replace") || config.agnes.apiKey.includes("替换");
}

/** 规范化 baseUrl，去掉末尾斜杠 */
function chatBaseUrl() {
  return config.agnes.baseUrl.replace(/\/+$/, "");
}

/**
 * 解析 OpenAI 流式响应体（data: {...} 行格式）。
 * @param body fetch 返回的 ReadableStream
 */
async function* parseOpenAIStream(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader(); // 获取流读取器
  const decoder = new TextDecoder(); // 二进制转 UTF-8 字符串
  let buffer = ""; // 未处理完的行缓冲

  while (true) {
    const { value, done } = await reader.read(); // 读取下一块
    if (done) break; // 流结束

    buffer += decoder.decode(value, { stream: true }); // 追加到缓冲区
    const lines = buffer.split(/\r?\n/); // 按行分割
    buffer = lines.pop() ?? ""; // 最后一行可能不完整，留到下次

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue; // 只处理 data: 行

      const data = line.slice(5).trim(); // 去掉 "data:" 前缀
      if (!data || data === "[DONE]") continue; // 空行或结束标记跳过

      const parsed = JSON.parse(data) as AgnesChatResponse;
      const delta = parsed.choices?.[0]?.delta?.content; // 提取增量文本
      if (delta) yield delta; // 有内容则 yield 给调用方
    }
  }
}

/**
 * 生成本地 Mock 回复文本（用于无 API Key 时的演示）。
 * @param messages 对话历史，用于提取用户问题摘要
 */
function mockAnswer(messages: ChatMessage[]) {
  const userMessage = [...messages].reverse().find((message) => message.role === "user")?.content ?? ""; // 最近一条 user 消息
  const shortPrompt = userMessage.slice(0, 500); // 截断避免 Mock 回复过长

  return [
    "【本地模拟回复】我已经收到你的问题，并完成了知识库检索和 RAG Prompt 组装。",
    "",
    "下面是传给模型的用户 Prompt 摘要：",
    shortPrompt,
    "",
    "当前是 mock 模式；配置 AGNES_API_KEY 后会调用真实 Agnes/Agenes 模型。"
  ].join("\n");
}

/**
 * 将完整 Mock 答案拆成逐字符流，模拟打字机效果。
 * @param answer 完整回复字符串
 */
async function* streamMockAnswer(answer: string) {
  for (const char of answer) {
    yield char; // 每次 yield 一个字符
    await new Promise((resolve) => setTimeout(resolve, 12)); // 12ms 间隔，模拟流式延迟
  }
}
