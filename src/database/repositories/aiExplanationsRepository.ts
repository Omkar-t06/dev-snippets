import { db } from '../db';
import { AIExplanation } from '../models/AIExplanation';

export const aiExplanationsRepository = {
    async getBySnippetId(snippetId: number) {
        return await db.getFirstAsync<AIExplanation>(
            `SELECT * FROM ai_explanations WHERE snippetId = ?`,
            [snippetId]
        );
    },

    async createOrUpdate(explanation: Omit<AIExplanation, 'id'>) {
        const existing = await this.getBySnippetId(explanation.snippetId);
        if (existing) {
            return await db.runAsync(
                `UPDATE ai_explanations SET response = ?, generatedAt = ? WHERE snippetId = ?`,
                [explanation.response, explanation.generatedAt || new Date().toISOString(), explanation.snippetId]
            );
        } else {
            return await db.runAsync(
                `INSERT INTO ai_explanations (snippetId, response, generatedAt) VALUES (?, ?, ?)`,
                [
                    explanation.snippetId,
                    explanation.response,
                    explanation.generatedAt || new Date().toISOString(),
                ]
            );
        }
    },

    async deleteBySnippetId(snippetId: number) {
        return await db.runAsync(
            `DELETE FROM ai_explanations WHERE snippetId = ?`,
            [snippetId]
        );
    },
};
