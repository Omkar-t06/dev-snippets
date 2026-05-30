import { useState, useCallback } from 'react';
import { snippetRepository } from '@/database/repositories/snippetsRepository';
import { Snippet } from '@/database/models/Snippet';

export const useFavorites = () => {
    const [favorites, setFavorites] = useState<Snippet[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchFavorites = useCallback(async (searchQuery?: string) => {
        try {
            setLoading(true);
            setError(null);
            const data = await snippetRepository.getFavorites(searchQuery);
            setFavorites(data);
        } catch (err: any) {
            console.error('Failed to load favorites:', err);
            setError(err.message || 'Error fetching favorites');
        } finally {
            setLoading(false);
        }
    }, []);

    const toggleFavorite = useCallback(
        async (id: number, isFavorite: boolean) => {
            try {
                await snippetRepository.toggleFavorite(id, isFavorite);
                // Refresh favorites
                await fetchFavorites();
            } catch (err: any) {
                console.error('Failed to toggle favorite:', err);
                setError(err.message || 'Error updating favorite status');
            }
        },
        [fetchFavorites]
    );

    return {
        favorites,
        loading,
        error,
        fetchFavorites,
        toggleFavorite,
    };
};
