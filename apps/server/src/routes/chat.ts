import express from "express";
import { config } from "../config.js";
import { chatWithAgnes, streamChatWithAgnes } from "../ai/agnesClient.js";
import { appDataStore, type ChannelType, type CustomerProfile } from "../services/appDataStore.js";
import { prepareRag } from "../services/ragService.js";

export const chatRouter = express.Router();

function writeSse(res: express.Response, event: string, data: unknown) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
  (res as express.Response & { flush?: () => void }).flush?.();
}

async function buildChatPayload(req: express.Request) {
  const message = String(req.body?.message ?? "").trim();
  const topK = Number(req.body?.topK ?? config.rag.topK);
  if (!message) {
    const error = new Error("message 不能为空"); error.name = "BadRequest"; throw error;
  }
  const channel = normalizeChannel(req.body?.channel);
  const conversation = appDataStore.ensureConversation({
    id: typeof req.body?.conversationId === "string" ? req.body.conversationId : undefined,
    channel,
    externalUserId: typeof req.body?.externalUserId === "string" ? req.body.externalUserId : undefined,
    customer: isCustomer(req.body?.customer) ? req.body.customer : undefined
  });
  appDataStore.appendMessage(conversation.id, "user", message);
  const rag = await prepareRag(message, Number.isFinite(topK) ? topK : config.rag.topK);
  return { message, channel, conversation, ...rag };
}

chatRouter.post("/", async (req, res, next) => {
  try {
    const payload = await buildChatPayload(req);
    const answer = payload.handoffRequired ? payload.fallbackAnswer : await chatWithAgnes(payload.messages);
    finishExchange(payload, answer);
    res.json({
      answer, references: payload.references, conversationId: payload.conversation.id,
      handoffRequired: payload.handoffRequired, handoffReason: payload.handoffReason
    });
  } catch (error) {
    if (error instanceof Error && error.name === "BadRequest") { res.status(400).json({ error: error.message }); return; }
    next(error);
  }
});

chatRouter.post("/stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  let payload: Awaited<ReturnType<typeof buildChatPayload>> | undefined;
  let answer = "";
  try {
    payload = await buildChatPayload(req);
    writeSse(res, "meta", { conversationId: payload.conversation.id, handoffRequired: payload.handoffRequired, handoffReason: payload.handoffReason });
    writeSse(res, "references", payload.references);
    if (payload.handoffRequired) {
      for (const delta of chunkText(payload.fallbackAnswer)) { answer += delta; writeSse(res, "delta", delta); }
    } else {
      for await (const delta of streamChatWithAgnes(payload.messages)) { answer += delta; writeSse(res, "delta", delta); }
    }
    finishExchange(payload, answer);
    writeSse(res, "done", { ok: true });
  } catch (error) {
    writeSse(res, "error", { message: error instanceof Error ? error.message : String(error) });
  } finally { res.end(); }
});

function finishExchange(payload: Awaited<ReturnType<typeof buildChatPayload>>, answer: string) {
  appDataStore.appendMessage(payload.conversation.id, "assistant", answer);
  if (payload.handoffRequired) appDataStore.updateConversation(payload.conversation.id, { status: "human", handoffReason: payload.handoffReason });
  appDataStore.addQaLog({
    conversationId: payload.conversation.id, channel: payload.channel, question: payload.message,
    answer, references: payload.references, hit: payload.hit, handoffRequired: payload.handoffRequired
  });
}

function normalizeChannel(value: unknown): ChannelType {
  return ["web", "wecom", "openclaw", "api"].includes(String(value)) ? String(value) as ChannelType : "web";
}

function isCustomer(value: unknown): value is CustomerProfile {
  return Boolean(value && typeof value === "object");
}

function chunkText(text: string) {
  return text.match(/.{1,4}/gu) ?? [text];
}
