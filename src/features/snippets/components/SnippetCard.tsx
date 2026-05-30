import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Snippet } from '@/database/models/Snippet';
import { getLanguageColor, getLanguageLogo } from './LanguageChip';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface SnippetCardProps {
    snippet: Snippet;
    onFavoriteToggle?: () => void;
}

export const formatRelativeTime = (dateString: string): string => {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
        return 'recently';
    }
};

export const SnippetCard: React.FC<SnippetCardProps> = ({ snippet, onFavoriteToggle }) => {
    const router = useRouter();
    const color = getLanguageColor(snippet.language);
    const logo = getLanguageLogo(snippet.language);

    // Truncate code to show a neat 3-line preview
    const codePreview = snippet.code.split('\n').slice(0, 3).join('\n');

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => router.push(`/snippet/${snippet.id}`)}
        >
            <View style={styles.header}>
                <View style={styles.titleSection}>
                    <View style={[styles.avatar, { backgroundColor: color }]}>
                        <Text style={styles.avatarText}>{logo}</Text>
                    </View>
                    <View style={styles.titleInfo}>
                        <Text style={styles.title} numberOfLines={1}>
                            {snippet.title}
                        </Text>
                        <Text style={styles.subtitle}>
                            {snippet.language} • {formatRelativeTime(snippet.updatedAt)}
                        </Text>
                    </View>
                </View>

                {onFavoriteToggle && (
                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={e => {
                            e.stopPropagation();
                            onFavoriteToggle();
                        }}
                    >
                        <FontAwesome
                            name={snippet.isFavorite ? 'star' : 'star-o'}
                            size={18}
                            color={snippet.isFavorite ? '#eab308' : '#4b5563'}
                        />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.codeContainer}>
                <Text style={styles.codeText} numberOfLines={3}>
                    {codePreview}
                </Text>
            </View>

            {snippet.tags && snippet.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                    {snippet.tags.slice(0, 4).map((tag, index) => (
                        <View key={index} style={styles.tagBadge}>
                            <Text style={styles.tagText}>#{tag}</Text>
                        </View>
                    ))}
                    {snippet.tags.length > 4 && (
                        <View style={styles.tagBadgeMore}>
                            <Text style={styles.tagTextMore}>+{snippet.tags.length - 4}</Text>
                        </View>
                    )}
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    titleSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 10,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: 'bold',
    },
    titleInfo: {
        flex: 1,
    },
    title: {
        color: '#f3f4f6',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 0.25,
    },
    subtitle: {
        color: '#9ca3af',
        fontSize: 12,
        marginTop: 1,
    },
    favoriteButton: {
        padding: 6,
    },
    codeContainer: {
        backgroundColor: '#090d16',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#1f2937',
    },
    codeText: {
        color: '#9ca3af',
        fontFamily: 'Courier', // Standard monospace fallback
        fontSize: 12,
        lineHeight: 18,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    tagBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#1f2937',
    },
    tagText: {
        color: '#9ca3af',
        fontSize: 11,
        fontWeight: '500',
    },
    tagBadgeMore: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    tagTextMore: {
        color: '#3b82f6',
        fontSize: 11,
        fontWeight: 'bold',
    },
});
