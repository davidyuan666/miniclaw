import { getDatabase, Session, Message } from "./db.js";
import { getConfig } from "./config.js";

export function getSession(chatId: number): Session {
  const db = getDatabase();
  const config = getConfig();

  const row = db
    .prepare("SELECT * FROM sessions WHERE chat_id = ?")
    .get(chatId) as Session | undefined;

  if (row) {
    return row;
  }

  const now = Date.now();
  const sessionId = `chat_${chatId}_${now}`;
  const systemMessage: Message = {
    role: "system",
    content: config.agent.system_prompt,
  };

  db.prepare(
    "INSERT INTO sessions (id, chat_id, messages, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  ).run(sessionId, chatId, JSON.stringify([systemMessage]), now, now);

  return {
    id: sessionId,
    chat_id: chatId,
    messages: JSON.stringify([systemMessage]),
    created_at: now,
    updated_at: now,
  };
}

export function getSessionMessages(chatId: number): Message[] {
  const session = getSession(chatId);
  return JSON.parse(session.messages) as Message[];
}

export function addUserMessage(chatId: number, content: string): void {
  const session = getSession(chatId);
  const messages = JSON.parse(session.messages) as Message[];

  messages.push({ role: "user", content });

  const config = getConfig();
  const maxHistory = config.agent.max_history;
  const trimmedMessages = trimMessages(messages, maxHistory);

  const db = getDatabase();
  db.prepare("UPDATE sessions SET messages = ?, updated_at = ? WHERE chat_id = ?").run(
    JSON.stringify(trimmedMessages),
    Date.now(),
    chatId
  );
}

export function addAssistantMessage(chatId: number, content: string): void {
  const session = getSession(chatId);
  const messages = JSON.parse(session.messages) as Message[];

  messages.push({ role: "assistant", content });

  const db = getDatabase();
  db.prepare("UPDATE sessions SET messages = ?, updated_at = ? WHERE chat_id = ?").run(
    JSON.stringify(messages),
    Date.now(),
    chatId
  );
}

function trimMessages(messages: Message[], maxHistory: number): Message[] {
  const systemMessages = messages.filter((m) => m.role === "system");
  const otherMessages = messages.filter((m) => m.role !== "system");

  const recentMessages = otherMessages.slice(-maxHistory);

  return [...systemMessages, ...recentMessages];
}

export function clearSession(chatId: number): void {
  const db = getDatabase();
  db.prepare("DELETE FROM sessions WHERE chat_id = ?").run(chatId);
}
