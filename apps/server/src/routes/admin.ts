import express from "express";
import { requireAdmin } from "../middleware/auth.js";
import { authenticate, issueToken } from "../services/authService.js";
import { appDataStore } from "../services/appDataStore.js";
import { channelStatus, createHandoffTicket } from "../services/integrations.js";

export const authRouter = express.Router();
export const adminRouter = express.Router();

authRouter.post("/login", (req, res) => {
  const username = String(req.body?.username ?? "");
  const password = String(req.body?.password ?? "");
  if (!authenticate(username, password)) { res.status(401).json({ error: "用户名或密码错误" }); return; }
  res.json({ token: issueToken(username), user: { username } });
});

adminRouter.use(requireAdmin);
adminRouter.get("/overview", (_req, res) => {
  res.json({ rag: appDataStore.ragStats(), channels: channelStatus(), tickets: appDataStore.listTickets() });
});
adminRouter.get("/conversations", (_req, res) => res.json({ conversations: appDataStore.listConversations() }));
adminRouter.get("/conversations/:id", (req, res) => {
  const conversation = appDataStore.getConversation(req.params.id);
  if (!conversation) { res.status(404).json({ error: "会话不存在" }); return; }
  res.json({ conversation });
});
adminRouter.patch("/conversations/:id/customer", (req, res, next) => {
  try { res.json({ conversation: appDataStore.updateConversation(req.params.id, { customer: req.body ?? {} }) }); }
  catch (error) { next(error); }
});
adminRouter.patch("/conversations/:id/handoff", async (req, res, next) => {
  try {
    const status = req.body?.status === "closed" || req.body?.status === "ai" ? req.body.status : "human";
    const reason = String(req.body?.reason ?? "客服手动转人工");
    const conversation = appDataStore.updateConversation(req.params.id, { status, handoffReason: reason });
    const ticket = status === "human" ? await createHandoffTicket(conversation.id, reason) : undefined;
    res.json({ conversation, ticket });
  } catch (error) { next(error); }
});
adminRouter.get("/reply-scripts", (_req, res) => res.json({ scripts: appDataStore.listReplyScripts() }));
adminRouter.post("/reply-scripts", (req, res) => {
  const title = String(req.body?.title ?? "").trim(); const content = String(req.body?.content ?? "").trim();
  if (!title || !content) { res.status(400).json({ error: "title 和 content 不能为空" }); return; }
  res.json({ script: appDataStore.saveReplyScript({ ...req.body, title, content }) });
});
adminRouter.delete("/reply-scripts/:id", (req, res) => res.json({ ok: appDataStore.deleteReplyScript(req.params.id) }));
adminRouter.get("/qa-logs", (req, res) => res.json({ logs: appDataStore.listQaLogs(Number(req.query.limit ?? 100)) }));

export const satisfactionRouter = express.Router();
satisfactionRouter.post("/:conversationId/satisfaction", (req, res, next) => {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) { res.status(400).json({ error: "rating 必须是 1 到 5 的整数" }); return; }
  try { res.json({ satisfaction: appDataStore.setSatisfaction(req.params.conversationId, rating, String(req.body?.comment ?? "") || undefined) }); }
  catch (error) { next(error); }
});
