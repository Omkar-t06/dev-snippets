import { db } from '../db';
import { Snippet } from '../models/Snippet';

const parseSnippet = (s: any): Snippet => {
    if (!s) return s;
    return {
        ...s,
        tags: typeof s.tags === 'string' ? JSON.parse(s.tags) : (s.tags || []),
        isFavorite: s.isFavorite === 1 || s.isFavorite === true,
    };
};

export const snippetRepository = {
    async getAll(searchQuery?: string, languageFilter?: string, sortBy: 'updatedAt' | 'title' | 'language' = 'updatedAt') {
        let sql = `SELECT * FROM snippets WHERE 1=1`;
        const params: any[] = [];

        if (searchQuery && searchQuery.trim() !== '') {
            sql += ` AND (title LIKE ? OR code LIKE ? OR tags LIKE ?)`;
            const term = `%${searchQuery.trim()}%`;
            params.push(term, term, term);
        }

        if (languageFilter && languageFilter.trim() !== '') {
            sql += ` AND language = ?`;
            params.push(languageFilter.trim());
        }

        // Sort safety checks
        let orderBy = 'updatedAt DESC';
        if (sortBy === 'title') {
            orderBy = 'title ASC';
        } else if (sortBy === 'language') {
            orderBy = 'language ASC';
        }

        sql += ` ORDER BY ${orderBy}`;

        const rows = await db.getAllAsync<any>(sql, params);
        return rows.map(parseSnippet);
    },

    async getById(id: number) {
        const row = await db.getFirstAsync<any>(
            `SELECT * FROM snippets WHERE id = ?`,
            [id]
        );
        return row ? parseSnippet(row) : null;
    },

    async create(snippet: Omit<Snippet, 'id'>) {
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
                JSON.stringify(snippet.tags || []),
                snippet.isFavorite ? 1 : 0,
                snippet.createdAt,
                snippet.updatedAt,
            ]
        );
    },

    async update(snippet: Snippet) {
        if (!snippet.id) throw new Error('Snippet ID required for update');
        return await db.runAsync(
            `
            UPDATE snippets
            SET title = ?, code = ?, language = ?, tags = ?, isFavorite = ?, updatedAt = ?
            WHERE id = ?
            `,
            [
                snippet.title,
                snippet.code,
                snippet.language,
                JSON.stringify(snippet.tags || []),
                snippet.isFavorite ? 1 : 0,
                snippet.updatedAt,
                snippet.id,
            ]
        );
    },

    async toggleFavorite(id: number, isFavorite: boolean) {
        return await db.runAsync(
            `UPDATE snippets SET isFavorite = ?, updatedAt = ? WHERE id = ?`,
            [isFavorite ? 1 : 0, new Date().toISOString(), id]
        );
    },

    async getFavorites(searchQuery?: string) {
        let sql = `SELECT * FROM snippets WHERE isFavorite = 1`;
        const params: any[] = [];

        if (searchQuery && searchQuery.trim() !== '') {
            sql += ` AND (title LIKE ? OR code LIKE ? OR tags LIKE ?)`;
            const term = `%${searchQuery.trim()}%`;
            params.push(term, term, term);
        }

        sql += ` ORDER BY updatedAt DESC`;
        const rows = await db.getAllAsync<any>(sql, params);
        return rows.map(parseSnippet);
    },

    async delete(id: number) {
        return await db.runAsync(
            `DELETE FROM snippets WHERE id = ?`,
            [id]
        );
    },

    async getStats() {
        const totalResult = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM snippets`
        );
        const favoriteResult = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM snippets WHERE isFavorite = 1`
        );
        const languageResult = await db.getFirstAsync<{ count: number }>(
            `SELECT COUNT(DISTINCT language) as count FROM snippets`
        );

        return {
            totalSnippets: totalResult?.count || 0,
            totalFavorites: favoriteResult?.count || 0,
            totalLanguages: languageResult?.count || 0,
        };
    },

    async getLanguagesWithCounts() {
        const rows = await db.getAllAsync<{ language: string; count: number }>(
            `SELECT language, COUNT(*) as count FROM snippets GROUP BY language ORDER BY count DESC`
        );
        return rows;
    },
};