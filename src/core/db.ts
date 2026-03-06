import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { getConfig } from "./config.js";

let db: Database.Database | null = null;

export interface Session {
  id: string;
  chat_id: number;
  messages: string; // JSON string
  created_at: number;
  updated_at: number;
}

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export function initDatabase(): Database.Database {
  if (db) return db;

  const config = getConfig();
  const dbPath = path.resolve(process.cwd(), config.database.path);

  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      chat_id INTEGER NOT NULL UNIQUE,
      messages TEXT DEFAULT '[]',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    return initDatabase();
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
