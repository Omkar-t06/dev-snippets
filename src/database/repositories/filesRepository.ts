import { db } from '../db';
import { FileItem } from '../models/FileItem';

export const filesRepository = {
    async getForSnippet(snippetId: number) {
        return await db.getAllAsync<FileItem>(
            `SELECT * FROM files WHERE snippetId = ? ORDER BY createdAt DESC`,
            [snippetId]
        );
    },

    async getAll(fileType?: string) {
        if (fileType) {
            return await db.getAllAsync<FileItem>(
                `SELECT * FROM files WHERE fileType = ? ORDER BY createdAt DESC`,
                [fileType]
            );
        }
        return await db.getAllAsync<FileItem>(
            `SELECT * FROM files ORDER BY createdAt DESC`
        );
    },

    async create(file: Omit<FileItem, 'id'>) {
        return await db.runAsync(
            `
            INSERT INTO files (snippetId, fileName, fileUri, fileType, createdAt)
            VALUES (?, ?, ?, ?, ?)
            `,
            [
                file.snippetId !== undefined ? file.snippetId : null,
                file.fileName,
                file.fileUri,
                file.fileType,
                file.createdAt || new Date().toISOString(),
            ]
        );
    },

    async delete(id: number) {
        return await db.runAsync(`DELETE FROM files WHERE id = ?`, [id]);
    },

    async deleteByUri(fileUri: string) {
        return await db.runAsync(`DELETE FROM files WHERE fileUri = ?`, [fileUri]);
    },

    async deleteBySnippetId(snippetId: number) {
        return await db.runAsync(`DELETE FROM files WHERE snippetId = ?`, [snippetId]);
    },
};
