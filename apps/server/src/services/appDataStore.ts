import crypto from "node:crypto";
import fs from "node:fs";
import { config } from "../config.js";

export type ChannelType = "web" | "wecom" | "openclaw" | "api";
export type ConversationStatus = "ai" | "human" | "closed";

export interface CustomerProfile {
  name?: string;
  phone?: string;
  email?: string;
  tags?: string[];
  notes?: string;
}

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  channel: ChannelType;
  externalUserId: string;
  status: ConversationStatus;
  handoffReason?: string;
  customer: CustomerProfile;
  messages: ConversationMessage[];
  satisfaction?: { rating: number; comment?: string; createdAt: string };
  createdAt: string;
  updatedAt: string;
}

export interface QaLog {
  id: string;
  conversationId: string;
  channel: ChannelType;
  question: string;
  answer: string;
  references: Array<{ sourceName: string; content: string; score: number }>;
  hit: boolean;
  handoffRequired: boolean;
  createdAt: string;
}

export interface ReplyScript {
  id: string;
  title: string;
  category: string;
  content: string;
  enabled: boolean;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  conversationId: string;
  title: string;
  description: string;
  status: "open" | "processing" | "closed";
  externalId?: string;
  createdAt: string;
  updatedAt: string;
}

interface AppData {
  conversations: Conversation[];
  qaLogs: QaLog[];
  replyScripts: ReplyScript[];
  tickets: Ticket[];
}

const defaultScripts: ReplyScript[] = [
  { id: crypto.randomUUID(), title: "转人工", category: "通用", content: "这个问题需要进一步确认，我现在为您转接人工客服。", enabled: true, updatedAt: new Date().toISOString() },
  { id: crypto.randomUUID(), title: "稍等确认", category: "通用", content: "收到，我正在帮您核实，请稍等。", enabled: true, updatedAt: new Date().toISOString() }
];

class AppDataStore {
  private data: AppData = { conversations: [], qaLogs: [], replyScripts: defaultScripts, tickets: [] };

  constructor() { this.load(); }

  ensureConversation(params: { id?: string; channel: ChannelType; externalUserId?: string; customer?: CustomerProfile }) {
    let conversation = params.id ? this.data.conversations.find((item) => item.id === params.id) : undefined;
    if (conversation) return conversation;
    const now = new Date().toISOString();
    conversation = {
      id: crypto.randomUUID(), channel: params.channel, externalUserId: params.externalUserId ?? crypto.randomUUID(),
      status: "ai", customer: params.customer ?? {}, messages: [], createdAt: now, updatedAt: now
    };
    this.data.conversations.unshift(conversation);
    this.save();
    return conversation;
  }

  appendMessage(conversationId: string, role: ConversationMessage["role"], content: string) {
    const conversation = this.requireConversation(conversationId);
    const now = new Date().toISOString();
    conversation.messages.push({ id: crypto.randomUUID(), role, content, createdAt: now });
    conversation.updatedAt = now;
    this.save();
  }

  listConversations() { return this.data.conversations.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); }
  getConversation(id: string) { return this.data.conversations.find((item) => item.id === id); }

  updateConversation(id: string, patch: { status?: ConversationStatus; handoffReason?: string; customer?: CustomerProfile }) {
    const item = this.requireConversation(id);
    if (patch.status) item.status = patch.status;
    if (patch.handoffReason !== undefined) item.handoffReason = patch.handoffReason;
    if (patch.customer) item.customer = { ...item.customer, ...patch.customer };
    item.updatedAt = new Date().toISOString();
    this.save();
    return item;
  }

  setSatisfaction(id: string, rating: number, comment?: string) {
    const item = this.requireConversation(id);
    item.satisfaction = { rating, comment, createdAt: new Date().toISOString() };
    item.updatedAt = new Date().toISOString();
    this.save();
    return item.satisfaction;
  }

  addQaLog(log: Omit<QaLog, "id" | "createdAt">) {
    const item: QaLog = { ...log, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    this.data.qaLogs.unshift(item);
    this.save();
    return item;
  }

  listQaLogs(limit = 100) { return this.data.qaLogs.slice(0, limit); }
  ragStats() {
    const total = this.data.qaLogs.length;
    const hits = this.data.qaLogs.filter((item) => item.hit).length;
    const handoffs = this.data.qaLogs.filter((item) => item.handoffRequired).length;
    return { total, hits, misses: total - hits, hitRate: total ? Number((hits / total).toFixed(4)) : 0, handoffs };
  }

  listReplyScripts() { return this.data.replyScripts; }
  saveReplyScript(input: Partial<ReplyScript> & Pick<ReplyScript, "title" | "content">) {
    const existing = input.id ? this.data.replyScripts.find((item) => item.id === input.id) : undefined;
    if (existing) Object.assign(existing, input, { updatedAt: new Date().toISOString() });
    else this.data.replyScripts.unshift({ id: crypto.randomUUID(), title: input.title, content: input.content, category: input.category ?? "通用", enabled: input.enabled ?? true, updatedAt: new Date().toISOString() });
    this.save();
    return existing ?? this.data.replyScripts[0];
  }

  deleteReplyScript(id: string) {
    const before = this.data.replyScripts.length;
    this.data.replyScripts = this.data.replyScripts.filter((item) => item.id !== id);
    this.save();
    return before !== this.data.replyScripts.length;
  }

  createTicket(input: Omit<Ticket, "id" | "status" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const ticket: Ticket = { ...input, id: crypto.randomUUID(), status: "open", createdAt: now, updatedAt: now };
    this.data.tickets.unshift(ticket);
    this.save();
    return ticket;
  }
  listTickets() { return this.data.tickets; }

  private requireConversation(id: string) {
    const item = this.getConversation(id);
    if (!item) throw new Error("会话不存在");
    return item;
  }

  private load() {
    try {
      if (fs.existsSync(config.paths.appDataFile)) this.data = JSON.parse(fs.readFileSync(config.paths.appDataFile, "utf8")) as AppData;
      else this.save();
    } catch { this.save(); }
  }
  private save() { fs.writeFileSync(config.paths.appDataFile, JSON.stringify(this.data, null, 2), "utf8"); }
}

export const appDataStore = new AppDataStore();
