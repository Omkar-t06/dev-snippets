import { db } from '../db';
import { Snippet } from '../models/Snippet';

export const snippetRepository = {
    async getAll() {
        return await db.getAllAsync<Snippet>(
            `SELECT * FROM snippets ORDER BY updatedAt DESC`
        );
    },

    async getById(id: number) {
        return await db.getFirstAsync<Snippet>(
            `SELECT * FROM snippets WHERE id = ?`,
            [id]
        );
    },

    async create(snippet: Snippet) {
        return await db.runAsync(
            `
      INSERT INTO snippets
      (title, code, language, tags, isFavorite, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
            [
                snippet.title,
                snippet.code,
                snippet.language,
                JSON.stringify(snippet.tags),
                snippet.isFavorite ? 1 : 0,
                snippet.createdAt,
                snippet.updatedAt,
            ]
        );
    },

    async delete(id: number) {
        return await db.runAsync(
            `DELETE FROM snippets WHERE id = ?`,
            [id]
        );
    },
};