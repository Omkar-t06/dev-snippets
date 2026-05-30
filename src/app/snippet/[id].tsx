import { FileItem } from '@/database/models/FileItem';
import { filesRepository } from '@/database/repositories/filesRepository';
import { useFiles } from '@/features/files/hooks/useFiles';
import { getLanguageColor } from '@/features/snippets/components/LanguageChip';
import { useSnippets } from '@/features/snippets/hooks/useSnippets';
import { Feather, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Share,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SnippetDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const snippetId = parseInt(id as string, 10);

    const {
        deleteSnippet,
        toggleFavorite,
        createSnippet,
    } = useSnippets();

    const { exportSnippet, shareFile } = useFiles();

    const [snippet, setSnippet] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [attachments, setAttachments] = useState<FileItem[]>([]);

    const loadSnippetData = async () => {
        try {
            setLoading(true);
            const { snippetRepository } = require('@/database/repositories/snippetsRepository');
            const data = await snippetRepository.getById(snippetId);
            if (data) {
                setSnippet(data);
                // Load attachments
                const files = await filesRepository.getForSnippet(snippetId);
                setAttachments(files);
            } else {
                Alert.alert('Error', 'Snippet not found.');
                router.back();
            }
        } catch (e) {
            console.error('Failed to load snippet:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (snippetId) {
            loadSnippetData();
        }
    }, [snippetId]);

    const handleCopyCode = async () => {
        if (!snippet) return;
        await Clipboard.setStringAsync(snippet.code);
        Alert.alert('Copied', 'Code copied to system clipboard.');
    };

    const handleFavorite = async () => {
        if (!snippet) return;
        const nextFav = !snippet.isFavorite;
        await toggleFavorite(snippet.id!, nextFav);
        setSnippet({ ...snippet, isFavorite: nextFav });
    };

    const handleShareText = async () => {
        if (!snippet) return;
        try {
            await Share.share({
                title: snippet.title,
                message: `// ${snippet.title} (${snippet.language})\n\n${snippet.code}`,
            });
        } catch (e) {
            Alert.alert('Error', 'Failed to share code.');
        }
    };

    const handleExport = async () => {
        if (!snippet) return;
        try {
            // Load format preference
            const format = (await AsyncStorage.getItem('DEVVAULT_DEFAULT_FORMAT')) || 'js';
            const uri = await exportSnippet(snippet.title, snippet.code, format);
            Alert.alert(
                'Export Successful',
                `Snippet exported as file successfully!\nLocation: exports/${snippet.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.${format}`,
                [
                    { text: 'OK' },
                    {
                        text: 'Share File',
                        onPress: () => shareFile(uri, snippet.title),
                    },
                ]
            );
        } catch (e) {
            Alert.alert('Error', 'Failed to export code as file.');
        }
    };

    const handleDuplicate = async () => {
        if (!snippet) return;
        try {
            const newId = await createSnippet(
                `${snippet.title} - Copy`,
                snippet.code,
                snippet.language,
                snippet.tags,
                false
            );
            Alert.alert('Duplicated', 'Snippet duplicated successfully!', [
                {
                    text: 'Open Duplicate',
                    onPress: () => router.push(`/snippet/${newId}`),
                },
                { text: 'OK', style: 'cancel' },
            ]);
        } catch (e) {
            Alert.alert('Error', 'Failed to duplicate snippet.');
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Confirm Delete',
            'Are you sure you want to delete this snippet? All attached screenshots and cached AI explanations will be permanently destroyed.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteSnippet(snippetId);
                        Alert.alert('Deleted', 'Snippet deleted successfully.');
                        router.replace('/(tabs)');
                    },
                },
            ]
        );
    };

    if (loading || !snippet) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            </SafeAreaView>
        );
    }

    const langColor = getLanguageColor(snippet.language);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header toolbar */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerButton} onPress={() => router.replace('/(tabs)')}>
                    <Feather name="arrow-left" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>
                    {snippet.title}
                </Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.headerButton}
                        onPress={() => router.push(`/snippet/edit/${snippetId}`)}
                    >
                        <Feather name="edit-2" size={16} color="#ffffff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerButton} onPress={handleDelete}>
                        <Feather name="trash-2" size={16} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Meta details */}
                <View style={styles.metaRow}>
                    <View style={[styles.langBadge, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: langColor }]}>
                        <View style={[styles.langDot, { backgroundColor: langColor }]} />
                        <Text style={styles.langText}>{snippet.language}</Text>
                    </View>

                    <TouchableOpacity style={styles.favoriteBadge} onPress={handleFavorite}>
                        <FontAwesome
                            name={snippet.isFavorite ? 'star' : 'star-o'}
                            size={18}
                            color={snippet.isFavorite ? '#eab308' : '#9ca3af'}
                        />
                        <Text style={styles.favText}>{snippet.isFavorite ? 'Favorited' : 'Favorite'}</Text>
                    </TouchableOpacity>
                </View>

                {/* Tags row */}
                {snippet.tags && snippet.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                        {snippet.tags.map((tag: string, index: number) => (
                            <View key={index} style={styles.tagBadge}>
                                <Text style={styles.tagText}>#{tag}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Styled Monospace Code Display Card */}
                <View style={styles.codeCard}>
                    <View style={styles.codeHeader}>
                        <Text style={styles.codeLanguage}>{snippet.language.toLowerCase()}</Text>
                        <TouchableOpacity style={styles.copyButton} onPress={handleCopyCode}>
                            <Feather name="copy" size={14} color="#9ca3af" />
                            <Text style={styles.copyButtonText}>Copy</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.codeScroll}>
                        <Text style={styles.codeText}>{snippet.code}</Text>
                    </ScrollView>
                </View>

                {/* Explain with AI Button Accent */}
                <TouchableOpacity
                    style={styles.aiButton}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/ai/explain/${snippetId}`)}
                >
                    <Feather name="zap" size={16} color="#ffffff" style={styles.aiIcon} />
                    <Text style={styles.aiButtonText}>Explain with AI</Text>
                </TouchableOpacity>

                {/* Action Grid Layout */}
                <Text style={styles.sectionTitle}>Operations</Text>
                <View style={styles.operationsGrid}>
                    <TouchableOpacity style={styles.opCard} onPress={() => router.push(`/snippet/edit/${snippetId}`)}>
                        <Feather name="edit" size={18} color="#9ca3af" />
                        <Text style={styles.opLabel}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.opCard} onPress={handleExport}>
                        <Feather name="download" size={18} color="#9ca3af" />
                        <Text style={styles.opLabel}>Export</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.opCard} onPress={handleShareText}>
                        <Feather name="share-2" size={18} color="#9ca3af" />
                        <Text style={styles.opLabel}>Share</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.opCard} onPress={handleDuplicate}>
                        <Feather name="copy" size={18} color="#9ca3af" />
                        <Text style={styles.opLabel}>Duplicate</Text>
                    </TouchableOpacity>
                </View>

                {/* Attachments Section */}
                {attachments.length > 0 && (
                    <View style={styles.attachmentsSection}>
                        <Text style={styles.sectionTitle}>Attachments ({attachments.length})</Text>
                        {attachments.map((file, idx) => (
                            <View key={idx} style={styles.attachmentCard}>
                                <View style={styles.attachmentDetails}>
                                    <Feather name="image" size={16} color="#3b82f6" />
                                    <View>
                                        <Text style={styles.attachmentName} numberOfLines={1}>
                                            {file.fileName}
                                        </Text>
                                        <Text style={styles.attachmentSize}>
                                            {new Date(file.createdAt).toLocaleDateString()}
                                        </Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={styles.attachmentAction}
                                    onPress={() => shareFile(file.fileUri, file.fileName)}
                                >
                                    <Feather name="external-link" size={16} color="#9ca3af" />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#090d16',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
    },
    headerButton: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 12,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 8,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 40,
    },
    metaRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 14,
    },
    langBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1.5,
        gap: 6,
    },
    langDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    langText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    favoriteBadge: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: '#1f2937',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    favText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: '600',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginBottom: 16,
    },
    tagBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#1f2937',
    },
    tagText: {
        color: '#9ca3af',
        fontSize: 12,
    },
    codeCard: {
        backgroundColor: '#090d16',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
    },
    codeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#111827',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
    },
    codeLanguage: {
        color: '#9ca3af',
        fontSize: 12,
        fontFamily: 'Courier',
        fontWeight: 'bold',
    },
    copyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    copyButtonText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: 'bold',
    },
    codeScroll: {
        padding: 16,
    },
    codeText: {
        color: '#f3f4f6',
        fontFamily: 'Courier',
        fontSize: 13,
        lineHeight: 20,
    },
    aiButton: {
        backgroundColor: '#3b82f6',
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        marginBottom: 24,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    aiIcon: {
        marginTop: 1,
    },
    aiButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: 'bold',
    },
    sectionTitle: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginBottom: 12,
    },
    operationsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24,
    },
    opCard: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 14,
        padding: 14,
        width: '47%',
        alignItems: 'center',
        gap: 8,
    },
    opLabel: {
        color: '#9ca3af',
        fontSize: 13,
        fontWeight: '600',
    },
    attachmentsSection: {
        marginTop: 8,
    },
    attachmentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 14,
        padding: 12,
        marginBottom: 8,
    },
    attachmentDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    attachmentName: {
        color: '#f3f4f6',
        fontSize: 13,
        fontWeight: 'bold',
        maxWidth: '85%',
    },
    attachmentSize: {
        color: '#6b7280',
        fontSize: 11,
        marginTop: 2,
    },
    attachmentAction: {
        padding: 6,
    },
});
