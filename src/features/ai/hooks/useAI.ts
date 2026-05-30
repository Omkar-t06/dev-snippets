import { useState, useCallback } from 'react';
import { aiService, AIExplanationResult } from '../services/aiService';
import { aiExplanationsRepository } from '@/database/repositories/aiExplanationsRepository';

export const useAI = () => {
    const [explanation, setExplanation] = useState<AIExplanationResult | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const getCachedExplanation = useCallback(async (snippetId: number) => {
        try {
            setLoading(true);
            setError(null);
            const cached = await aiExplanationsRepository.getBySnippetId(snippetId);
            if (cached) {
                const parsed: AIExplanationResult = JSON.parse(cached.response);
                setExplanation(parsed);
                return parsed;
            }
            setExplanation(null);
            return null;
        } catch (err: any) {
            console.error('Failed to get cached explanation:', err);
            setError('Failed to load cached explanation');
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const generateExplanation = useCallback(
        async (
            snippetId: number,
            code: string,
            language: string,
            forceRefresh: boolean = false
        ) => {
            try {
                setLoading(true);
                setError(null);

                if (!forceRefresh) {
                    // Check local SQLite cache first
                    const cached = await aiExplanationsRepository.getBySnippetId(snippetId);
                    if (cached) {
                        const parsed: AIExplanationResult = JSON.parse(cached.response);
                        setExplanation(parsed);
                        setLoading(false);
                        return parsed;
                    }
                }

                // Query API (or Offline Fallback)
                const result = await aiService.generateExplanation(code, language);

                // Save to local cache
                await aiExplanationsRepository.createOrUpdate({
                    snippetId,
                    response: JSON.stringify(result),
                    generatedAt: new Date().toISOString(),
                });

                setExplanation(result);
                return result;
            } catch (err: any) {
                console.error('Failed to generate AI explanation:', err);
                setError(err.message || 'Error generating explanation');
                throw err;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return {
        explanation,
        loading,
        error,
        getCachedExplanation,
        generateExplanation,
    };
};
