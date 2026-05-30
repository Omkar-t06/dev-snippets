import { useState, useCallback } from 'react';
import { snippetRepository } from '@/database/repositories/snippetsRepository';
import { filesRepository } from '@/database/repositories/filesRepository';
import { aiExplanationsRepository } from '@/database/repositories/aiExplanationsRepository';
import { Snippet } from '@/database/models/Snippet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

export const useSnippets = () => {
    const [snippets, setSnippets] = useState<Snippet[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState({ totalSnippets: 0, totalFavorites: 0, totalLanguages: 0 });
    const [languages, setLanguages] = useState<{ language: string; count: number }[]>([]);

    const fetchStats = useCallback(async () => {
        try {
            const currentStats = await snippetRepository.getStats();
            const currentLangs = await snippetRepository.getLanguagesWithCounts();
            setStats(currentStats);
            setLanguages(currentLangs);
        } catch (err) {
            console.error('Failed to fetch snippet stats:', err);
        }
    }, []);

    const fetchSnippets = useCallback(
        async (searchQuery?: string, languageFilter?: string) => {
            try {
                setLoading(true);
                setError(null);

                // Load sort setting from AsyncStorage
                const sortByString = (await AsyncStorage.getItem('DEVVAULT_SORT_BY')) || 'updatedAt';
                const sortBy = sortByString as 'updatedAt' | 'title' | 'language';

                const data = await snippetRepository.getAll(searchQuery, languageFilter, sortBy);
                setSnippets(data);
                await fetchStats();
            } catch (err: any) {
                console.error('Failed to load snippets:', err);
                setError(err.message || 'Error fetching snippets');
            } finally {
                setLoading(false);
            }
        },
        [fetchStats]
    );

    const createSnippet = useCallback(
        async (
            title: string,
            code: string,
            language: string,
            tags: string[],
            isFavorite: boolean = false
        ) => {
            try {
                setLoading(true);
                const now = new Date().toISOString();
                const result = await snippetRepository.create({
                    title,
                    code,
                    language,
                    tags,
                    isFavorite,
                    createdAt: now,
                    updatedAt: now,
                });
                await fetchSnippets();
                return result.lastInsertRowId; // SQLite lastInsertRowId
            } catch (err: any) {
                console.error('Failed to create snippet:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchSnippets]
    );

    const updateSnippet = useCallback(
        async (snippet: Snippet) => {
            try {
                setLoading(true);
                const updated: Snippet = {
                    ...snippet,
                    updatedAt: new Date().toISOString(),
                };
                await snippetRepository.update(updated);
                await fetchSnippets();
            } catch (err: any) {
                console.error('Failed to update snippet:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchSnippets]
    );

    const deleteSnippet = useCallback(
        async (id: number) => {
            try {
                setLoading(true);

                // 1. Delete associated files on disk & SQL DB
                const files = await filesRepository.getForSnippet(id);
                for (const file of files) {
                    const info = await FileSystem.getInfoAsync(file.fileUri);
                    if (info.exists) {
                        await FileSystem.deleteAsync(file.fileUri);
                    }
                }
                await filesRepository.deleteBySnippetId(id);

                // 2. Delete cached AI explanations
                await aiExplanationsRepository.deleteBySnippetId(id);

                // 3. Delete snippet
                await snippetRepository.delete(id);

                await fetchSnippets();
            } catch (err: any) {
                console.error('Failed to delete snippet:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchSnippets]
    );

    const toggleFavorite = useCallback(
        async (id: number, isFavorite: boolean) => {
            try {
                await snippetRepository.toggleFavorite(id, isFavorite);
                await fetchSnippets();
            } catch (err: any) {
                console.error('Failed to toggle favorite:', err);
                setError(err.message || 'Error updating favorite status');
            }
        },
        [fetchSnippets]
    );

    return {
        snippets,
        loading,
        error,
        stats,
        languages,
        fetchSnippets,
        fetchStats,
        createSnippet,
        updateSnippet,
        deleteSnippet,
        toggleFavorite,
    };
};
