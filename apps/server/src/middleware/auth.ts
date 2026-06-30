import type express from "express";
import { verifyToken } from "../services/authService.js";

export function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
  if (!verifyToken(token)) { res.status(401).json({ error: "请先登录后台" }); return; }
  next();
}
