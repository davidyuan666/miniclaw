import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getConfig } from "../core/config.js";
import { logger } from "../core/logger.js";
import { chatWithAI } from "../agent/chat.js";
import { clearSession, getSessionMessages } from "../core/session.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.join(__dirname, "..", "..", "web");

let server: http.Server | null = null;

async function handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  const url = req.url || "";

  if (url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", timestamp: Date.now() }));
    return;
  }

  if (url === "/" || url === "/index.html") {
    const htmlPath = path.join(WEB_DIR, "index.html");
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, "utf-8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }
  }

  if (url.startsWith("/chat") && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { message, chatId } = JSON.parse(body);
        
        if (!message || !chatId) {
          res.writeHead(400, { "Content-Type": "application/json", ...headers });
          res.end(JSON.stringify({ error: "Missing message or chatId" }));
          return;
        }

        logger.info(`Received message from chat ${chatId}: ${message.substring(0, 30)}...`);

        const response = await chatWithAI(chatId, message);

        res.writeHead(200, { "Content-Type": "application/json", ...headers });
        res.end(JSON.stringify({
          reply: response.content,
          chatId,
        }));
      } catch (error: any) {
        logger.error("Chat error", error);
        res.writeHead(500, { "Content-Type": "application/json", ...headers });
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  if (url.startsWith("/session/") && req.method === "GET") {
    const chatId = parseInt(url.split("/")[2]);
    if (isNaN(chatId)) {
      res.writeHead(400, { "Content-Type": "application/json", ...headers });
      res.end(JSON.stringify({ error: "Invalid chatId" }));
      return;
    }

    const messages = getSessionMessages(chatId);
    res.writeHead(200, { "Content-Type": "application/json", ...headers });
    res.end(JSON.stringify({ chatId, messages }));
    return;
  }

  if (url.startsWith("/session/") && req.method === "DELETE") {
    const chatId = parseInt(url.split("/")[2]);
    if (isNaN(chatId)) {
      res.writeHead(400, { "Content-Type": "application/json", ...headers });
      res.end(JSON.stringify({ error: "Invalid chatId" }));
      return;
    }

    clearSession(chatId);
    res.writeHead(200, { "Content-Type": "application/json", ...headers });
    res.end(JSON.stringify({ success: true, chatId }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json", ...headers });
  res.end(JSON.stringify({ error: "Not found" }));
}

export async function startGateway(): Promise<void> {
  const config = getConfig();

  server = http.createServer(handleRequest);

  return new Promise((resolve) => {
    server!.listen(config.gateway.port, config.gateway.host, () => {
      logger.info(`Gateway server started on ${config.gateway.host}:${config.gateway.port}`);
      logger.info(`Web UI: http://${config.gateway.host}:${config.gateway.port}/`);
      logger.info(`API Endpoints:`);
      logger.info(`  POST /chat     - Send a message (body: { message: string, chatId: number })`);
      logger.info(`  GET  /session/:chatId - Get session history`);
      logger.info(`  DELETE /session/:chatId - Clear session`);
      resolve();
    });
  });
}

export async function stopGateway(): Promise<void> {
  return new Promise((resolve) => {
    if (server) {
      server.close(() => {
        logger.info("Gateway server stopped");
        server = null;
        resolve();
      });
    } else {
      resolve();
    }
  });
}
