import express from "express";
import { chatWithAgnes } from "../ai/agnesClient.js";
import { appDataStore, type ChannelType } from "../services/appDataStore.js";
import { prepareRag } from "../services/ragService.js";
import { channelStatus, createHandoffTicket, relayToOpenClaw, sendWecomText } from "../services/integrations.js";

export const channelsRouter = express.Router();

channelsRouter.get("/status", (_req, res) => res.json(channelStatus()));

/** 多渠道统一消息入口。 */
channelsRouter.post("/messages", async (req, res, next) => {
  try {
    const message = String(req.body?.message ?? "").trim();
    if (!message) { res.status(400).json({ error: "message 不能为空" }); return; }
    const channel = normalizeChannel(req.body?.channel);
    const conversation = appDataStore.ensureConversation({
      id: typeof req.body?.conversationId === "string" ? req.body.conversationId : undefined,
      channel, externalUserId: String(req.body?.externalUserId ?? "anonymous"), customer: req.body?.customer
    });
    appDataStore.appendMessage(conversation.id, "user", message);
    const rag = await prepareRag(message);
    const answer = rag.handoffRequired ? rag.fallbackAnswer : await chatWithAgnes(rag.messages);
    appDataStore.appendMessage(conversation.id, "assistant", answer);
    appDataStore.addQaLog({ conversationId: conversation.id, channel, question: message, answer, references: rag.references, hit: rag.hit, handoffRequired: rag.handoffRequired });
    let ticket;
    if (rag.handoffRequired) {
      appDataStore.updateConversation(conversation.id, { status: "human", handoffReason: rag.handoffReason });
      ticket = await createHandoffTicket(conversation.id, rag.handoffReason ?? "知识库未命中");
    }
    if (channel === "wecom") await sendWecomText(answer);
    res.json({ conversationId: conversation.id, answer, references: rag.references, handoffRequired: rag.handoffRequired, ticket });
  } catch (error) { next(error); }
});

channelsRouter.post("/wecom/webhook", async (req, res, next) => {
  try {
    req.body = { ...req.body, channel: "wecom", message: req.body?.message ?? req.body?.text?.content };
    const message = String(req.body.message ?? "").trim();
    if (!message) { res.status(400).json({ error: "缺少 message 或 text.content" }); return; }
    const rag = await prepareRag(message);
    const answer = rag.handoffRequired ? rag.fallbackAnswer : await chatWithAgnes(rag.messages);
    const sent = await sendWecomText(answer);
    res.json({ ok: true, answer, sent });
  } catch (error) { next(error); }
});

channelsRouter.post("/openclaw/relay", async (req, res, next) => {
  try { res.json(await relayToOpenClaw(req.body)); } catch (error) { next(error); }
});

function normalizeChannel(value: unknown): ChannelType {
  return ["web", "wecom", "openclaw", "api"].includes(String(value)) ? String(value) as ChannelType : "api";
}
