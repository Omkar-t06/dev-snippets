import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('devvault.db');

export const initializeDatabase = async () => {
    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS snippets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      language TEXT NOT NULL,
      tags TEXT,
      isFavorite INTEGER DEFAULT 0,
      createdAt TEXT,
      updatedAt TEXT
    );

    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snippetId INTEGER,
      fileName TEXT NOT NULL,
      fileUri TEXT NOT NULL,
      fileType TEXT NOT NULL,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS ai_explanations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snippetId INTEGER,
      response TEXT NOT NULL,
      generatedAt TEXT
    );
  `);
};