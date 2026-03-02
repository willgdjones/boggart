import Database from 'better-sqlite3';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import type { Profile, EntityGraph, GeneratedContent } from '@boggart/shared';

const dbPath = process.env.SQLITE_PATH || './data/boggart.db';
const dbDir = path.dirname(dbPath);
mkdirSync(dbDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Auto-create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS profiles (
    user_id TEXT PRIMARY KEY,
    data JSON
  );
  CREATE TABLE IF NOT EXISTS entities (
    user_id TEXT PRIMARY KEY,
    data JSON
  );
  CREATE TABLE IF NOT EXISTS content (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    data JSON
  );
`);

const stmts = {
  getProfile: db.prepare('SELECT data FROM profiles WHERE user_id = ?'),
  getEntities: db.prepare('SELECT data FROM entities WHERE user_id = ?'),
  getContent: db.prepare('SELECT data FROM content WHERE user_id = ? ORDER BY rowid'),
  getContentById: db.prepare('SELECT data FROM content WHERE id = ? AND user_id = ?'),
  upsertUser: db.prepare('INSERT OR IGNORE INTO users (id) VALUES (?)'),
  upsertProfile: db.prepare('INSERT OR REPLACE INTO profiles (user_id, data) VALUES (?, ?)'),
  upsertEntities: db.prepare('INSERT OR REPLACE INTO entities (user_id, data) VALUES (?, ?)'),
  addContent: db.prepare('INSERT OR REPLACE INTO content (id, user_id, data) VALUES (?, ?, ?)'),
  deleteUserData: db.prepare('DELETE FROM profiles WHERE user_id = ?'),
  deleteUserEntities: db.prepare('DELETE FROM entities WHERE user_id = ?'),
  deleteUserContent: db.prepare('DELETE FROM content WHERE user_id = ?'),
  deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
};

class Store {
  getProfile(userId: string): Profile | null {
    const row = stmts.getProfile.get(userId) as { data: string } | undefined;
    return row ? JSON.parse(row.data) : null;
  }

  getEntities(userId: string): EntityGraph | null {
    const row = stmts.getEntities.get(userId) as { data: string } | undefined;
    return row ? JSON.parse(row.data) : null;
  }

  getContent(userId: string): GeneratedContent[] {
    const rows = stmts.getContent.all(userId) as { data: string }[];
    return rows.map((r) => JSON.parse(r.data));
  }

  getContentById(userId: string, contentId: string): GeneratedContent | undefined {
    const row = stmts.getContentById.get(contentId, userId) as { data: string } | undefined;
    return row ? JSON.parse(row.data) : undefined;
  }

  upsert(userId: string, profile: Profile, entities: EntityGraph): void {
    stmts.upsertUser.run(userId);
    stmts.upsertProfile.run(userId, JSON.stringify(profile));
    stmts.upsertEntities.run(userId, JSON.stringify(entities));
  }

  addContent(userId: string, content: GeneratedContent): void {
    stmts.upsertUser.run(userId);
    stmts.addContent.run(content.id, userId, JSON.stringify(content));
  }

  updateContent(userId: string, content: GeneratedContent): void {
    stmts.addContent.run(content.id, userId, JSON.stringify(content));
  }

  deleteAllUserData(userId: string): void {
    stmts.deleteUserData.run(userId);
    stmts.deleteUserEntities.run(userId);
    stmts.deleteUserContent.run(userId);
    stmts.deleteUser.run(userId);
  }
}

export const store = new Store();
