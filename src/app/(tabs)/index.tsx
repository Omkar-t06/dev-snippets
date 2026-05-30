import { useFiles } from '@/features/files/hooks/useFiles';
import { LanguageChip } from '@/features/snippets/components/LanguageChip';
import { SearchBar } from '@/features/snippets/components/SearchBar';
import { SnippetCard } from '@/features/snippets/components/SnippetCard';
import { useSnippets } from '@/features/snippets/hooks/useSnippets';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
    const router = useRouter();
    const {
        snippets,
        loading,
        stats,
        languages,
        fetchSnippets,
        toggleFavorite,
    } = useSnippets();

    const { initializeFiles } = useFiles();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // Load data on screen focus
    useFocusEffect(
        React.useCallback(() => {
            fetchSnippets(searchQuery, selectedLanguage || undefined);
            initializeFiles(); // Ensure directories and templates are loaded
        }, [searchQuery, selectedLanguage])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchSnippets(searchQuery, selectedLanguage || undefined);
        setRefreshing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header section */}
            <View style={styles.header}>
                <View style={styles.headerTitles}>
                    <View style={styles.appTitleContainer}>
                        <Text style={styles.appTitle}>DevVault</Text>
                        <Feather name="zap" size={16} color="#3b82f6" style={styles.zapIcon} />
                    </View>
                    <Text style={styles.welcomeText}>Welcome back, Developer 👋</Text>
                    <Text style={styles.subText}>All your snippets in one place.</Text>
                </View>
                <TouchableOpacity
                    style={styles.settingsButton}
                    onPress={() => router.push('/(tabs)/settings')}
                >
                    <Feather name="settings" size={20} color="#9ca3af" />
                </TouchableOpacity>
            </View>

            {/* Stats Dashboard Grid */}
            <View style={styles.statsContainer}>
                <View style={[styles.statCard, styles.statCardBlue]}>
                    <View style={[styles.statIconContainer, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                        <Feather name="code" size={16} color="#3b82f6" />
                    </View>
                    <Text style={styles.statNumber}>{stats.totalSnippets}</Text>
                    <Text style={styles.statLabel}>Snippets</Text>
                </View>

                <View style={[styles.statCard, styles.statCardPurple]}>
                    <View style={[styles.statIconContainer, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
                        <Feather name="star" size={16} color="#8b5cf6" />
                    </View>
                    <Text style={styles.statNumber}>{stats.totalFavorites}</Text>
                    <Text style={styles.statLabel}>Favorites</Text>
                </View>

                <View style={[styles.statCard, styles.statCardGreen]}>
                    <View style={[styles.statIconContainer, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                        <Feather name="cpu" size={16} color="#10b981" />
                    </View>
                    <Text style={styles.statNumber}>{stats.totalLanguages}</Text>
                    <Text style={styles.statLabel}>Languages</Text>
                </View>
            </View>

            {/* Search component */}
            <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

            {/* Language Selection Filter List */}
            <View style={styles.languagesWrapper}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Languages</Text>
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.languagesList}
                >
                    <LanguageChip
                        language="All"
                        count={stats.totalSnippets}
                        isSelected={selectedLanguage === null}
                        onPress={() => setSelectedLanguage(null)}
                    />
                    {languages.map((item, idx) => (
                        <LanguageChip
                            key={idx}
                            language={item.language}
                            count={item.count}
                            isSelected={selectedLanguage === item.language}
                            onPress={() => setSelectedLanguage(item.language)}
                        />
                    ))}
                </ScrollView>
            </View>

            {/* Snippets Core Lists */}
            <View style={styles.listContainer}>
                <View style={styles.sectionHeaderPadding}>
                    <Text style={styles.sectionTitle}>Recent Snippets</Text>
                </View>

                {loading && snippets.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#3b82f6" />
                    </View>
                ) : (
                    <FlatList
                        data={snippets}
                        keyExtractor={item => item.id!.toString()}
                        renderItem={({ item }) => (
                            <SnippetCard
                                snippet={item}
                                onFavoriteToggle={() => toggleFavorite(item.id!, !item.isFavorite)}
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
                                    <Feather name="code" size={40} color="#4b5563" />
                                </View>
                                <Text style={styles.emptyTitle}>No Snippets Saved Yet</Text>
                                <Text style={styles.emptySubText}>
                                    Store reusable snippets offline and view AI analyses on your phone!
                                </Text>
                                <TouchableOpacity
                                    style={styles.emptyButton}
                                    onPress={() => router.push('/snippet/create')}
                                >
                                    <Text style={styles.emptyButtonText}>Create Snippet</Text>
                                </TouchableOpacity>
                            </View>
                        }
                        contentContainerStyle={styles.listContent}
                    />
                )}
            </View>

            {/* High fidelity Floating Action + Button */}
            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => router.push('/snippet/create')}
            >
                <Feather name="plus" size={24} color="#ffffff" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#090d16',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    headerTitles: {
        flex: 1,
    },
    appTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    appTitle: {
        color: '#ffffff',
        fontSize: 22,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    zapIcon: {
        marginTop: 2,
    },
    welcomeText: {
        color: '#f3f4f6',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 6,
    },
    subText: {
        color: '#6b7280',
        fontSize: 13,
        marginTop: 2,
    },
    settingsButton: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        padding: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginVertical: 12,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        padding: 12,
        alignItems: 'flex-start',
    },
    statCardBlue: {
        borderLeftWidth: 3,
        borderLeftColor: '#3b82f6',
    },
    statCardPurple: {
        borderLeftWidth: 3,
        borderLeftColor: '#8b5cf6',
    },
    statCardGreen: {
        borderLeftWidth: 3,
        borderLeftColor: '#10b981',
    },
    statIconContainer: {
        width: 28,
        height: 28,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statNumber: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    statLabel: {
        color: '#6b7280',
        fontSize: 12,
        marginTop: 2,
    },
    languagesWrapper: {
        marginVertical: 4,
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 8,
    },
    sectionHeaderPadding: {
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    sectionTitle: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.25,
    },
    languagesList: {
        paddingHorizontal: 20,
        paddingBottom: 4,
    },
    listContainer: {
        flex: 1,
        marginTop: 10,
    },
    listContent: {
        paddingBottom: 80,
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
        paddingVertical: 60,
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
        marginBottom: 20,
    },
    emptyButton: {
        backgroundColor: '#3b82f6',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 12,
    },
    emptyButtonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#3b82f6',
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
});
