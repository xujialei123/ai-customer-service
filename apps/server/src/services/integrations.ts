import { config } from "../config.js";
import { appDataStore } from "./appDataStore.js";

export async function sendWecomText(content: string) {
  if (!config.channels.wecomWebhookUrl) return { configured: false, sent: false };
  const response = await fetch(config.channels.wecomWebhookUrl, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ msgtype: "text", text: { content } })
  });
  if (!response.ok) throw new Error(`企业微信 Webhook 请求失败：${response.status} ${await response.text()}`);
  return { configured: true, sent: true };
}

export async function relayToOpenClaw(payload: unknown) {
  if (!config.channels.openClawBaseUrl) return { configured: false, relayed: false };
  const source = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const input = typeof source.message === "string" ? source.message : JSON.stringify(payload);
  const response = await fetch(`${config.channels.openClawBaseUrl.replace(/\/$/, "")}/v1/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(config.channels.openClawApiKey ? { Authorization: `Bearer ${config.channels.openClawApiKey}` } : {}),
      "x-openclaw-message-channel": "ai-customer-service"
    },
    body: JSON.stringify({ model: "openclaw", input, user: source.externalUserId })
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`OpenClaw 中转失败：${response.status} ${text}`);
  return { configured: true, relayed: true, response: safeJson(text) };
}

export async function createHandoffTicket(conversationId: string, reason: string) {
  const conversation = appDataStore.getConversation(conversationId);
  if (!conversation) throw new Error("会话不存在");
  const localTicket = appDataStore.createTicket({
    conversationId,
    title: `客服转人工：${conversation.customer.name ?? conversation.externalUserId}`,
    description: reason
  });
  if (!config.channels.ticketSystemUrl) return { ticket: localTicket, externalConfigured: false };
  const response = await fetch(config.channels.ticketSystemUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(config.channels.ticketSystemApiKey ? { Authorization: `Bearer ${config.channels.ticketSystemApiKey}` } : {})
    },
    body: JSON.stringify(localTicket)
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`外部工单创建失败：${response.status} ${text}`);
  return { ticket: localTicket, externalConfigured: true, externalResponse: safeJson(text) };
}

export function channelStatus() {
  return {
    webWidget: { configured: true },
    wecom: { configured: Boolean(config.channels.wecomWebhookUrl) },
    openclaw: { configured: Boolean(config.channels.openClawBaseUrl) },
    ticketSystem: { configured: Boolean(config.channels.ticketSystemUrl), localFallback: true }
  };
}

function safeJson(text: string) {
  try { return JSON.parse(text) as unknown; } catch { return text; }
}
