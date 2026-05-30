import { SearchBar } from '@/features/snippets/components/SearchBar';
import { SnippetCard } from '@/features/snippets/components/SnippetCard';
import { useFavorites } from '@/features/snippets/hooks/useFavorites';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritesScreen() {
    const { favorites, loading, fetchFavorites, toggleFavorite } = useFavorites();
    const [searchQuery, setSearchQuery] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            fetchFavorites(searchQuery);
        }, [searchQuery])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchFavorites(searchQuery);
        setRefreshing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.title}>Favorites</Text>
                    <Feather name="star" size={20} color="#eab308" style={styles.starIcon} />
                </View>
                <Text style={styles.subText}>Quick access to your most important snippets.</Text>
            </View>

            {/* Search */}
            <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search favorites..." />

            {/* List */}
            <View style={styles.listContainer}>
                {loading && favorites.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#3b82f6" />
                    </View>
                ) : (
                    <FlatList
                        data={favorites}
                        keyExtractor={item => item.id!.toString()}
                        renderItem={({ item }) => (
                            <SnippetCard
                                snippet={item}
                                onFavoriteToggle={() => toggleFavorite(item.id!, false)}
                            />
                        )}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#3b82f6"
                            />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <View style={styles.emptyIconContainer}>
                                    <Feather name="star" size={40} color="#4b5563" />
                                </View>
                                <Text style={styles.emptyTitle}>No Favorites Yet</Text>
                                <Text style={styles.emptySubText}>
                                    Tap the star on any snippet card to add it to your quick-access favorites list.
                                </Text>
                            </View>
                        }
                        contentContainerStyle={styles.listContent}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#090d16',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    title: {
        color: '#ffffff',
        fontSize: 22,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    starIcon: {
        marginTop: 2,
    },
    subText: {
        color: '#6b7280',
        fontSize: 13,
        marginTop: 4,
    },
    listContainer: {
        flex: 1,
        marginTop: 4,
    },
    listContent: {
        paddingBottom: 20,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingVertical: 100,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#111827',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#1f2937',
    },
    emptyTitle: {
        color: '#f3f4f6',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubText: {
        color: '#6b7280',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 18,
    },
});
