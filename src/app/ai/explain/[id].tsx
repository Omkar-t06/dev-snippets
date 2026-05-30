import { useAI } from '@/features/ai/hooks/useAI';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'explanation' | 'summary' | 'suggestions';

export default function AIExplanationScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const snippetId = parseInt(id as string, 10);

    const {
        explanation,
        loading,
        error,
        getCachedExplanation,
        generateExplanation,
    } = useAI();

    const [snippet, setSnippet] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<TabType>('explanation');

    const loadData = async (force: boolean = false) => {
        try {
            const { snippetRepository } = require('@/database/repositories/snippetsRepository');
            const data = await snippetRepository.getById(snippetId);
            if (data) {
                setSnippet(data);
                // Call generate AI explanation (it checks SQLite caching internally)
                await generateExplanation(snippetId, data.code, data.language, force);
            } else {
                Alert.alert('Error', 'Snippet not found.');
                router.back();
            }
        } catch (e) {
            console.error('Error getting AI analysis:', e);
        }
    };

    useEffect(() => {
        if (snippetId) {
            loadData(false);
        }
    }, [snippetId]);

    const handleRegenerate = () => {
        Alert.alert(
            'Regenerate Analysis',
            'Are you sure you want to regenerate AI explanations? This will bypass local cache and query the online provider.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Regenerate',
                    onPress: () => loadData(true),
                },
            ]
        );
    };

    if (!snippet) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={20} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>
                    AI Code Explanation
                </Text>
                <TouchableOpacity style={styles.regenerateHeaderButton} onPress={handleRegenerate}>
                    <Feather name="refresh-cw" size={16} color="#ffffff" />
                </TouchableOpacity>
            </View>

            {/* Sub-header detailing snippet context */}
            <View style={styles.snippetHeaderPanel}>
                <Text style={styles.snippetTitle} numberOfLines={1}>
                    {snippet.title}
                </Text>
                <Text style={styles.snippetMeta}>
                    Local analysis in {snippet.language}
                </Text>
            </View>

            {/* Tab Pills Selection Row */}
            <View style={styles.tabBar}>
                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'explanation' && styles.tabButtonActive]}
                    onPress={() => setActiveTab('explanation')}
                >
                    <Text style={[styles.tabText, activeTab === 'explanation' && styles.tabTextActive]}>
                        Explanation
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'summary' && styles.tabButtonActive]}
                    onPress={() => setActiveTab('summary')}
                >
                    <Text style={[styles.tabText, activeTab === 'summary' && styles.tabTextActive]}>
                        Summary
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'suggestions' && styles.tabButtonActive]}
                    onPress={() => setActiveTab('suggestions')}
                >
                    <Text style={[styles.tabText, activeTab === 'suggestions' && styles.tabTextActive]}>
                        Suggestions
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Dynamic Content Display */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={styles.loadingText}>Running static and semantic analysis...</Text>
                </View>
            ) : error ? (
                <View style={styles.errorContainer}>
                    <Feather name="alert-triangle" size={32} color="#ef4444" style={styles.errorIcon} />
                    <Text style={styles.errorTitle}>Analysis Refused</Text>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.errorButton} onPress={() => loadData(true)}>
                        <Text style={styles.errorButtonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            ) : explanation ? (
                <ScrollView contentContainerStyle={styles.explanationScroll}>
                    <View style={styles.contentCard}>
                        <Markdown
                            style={{
                                body: {
                                    color: '#f3f4f6',
                                    fontSize: 15,
                                    lineHeight: 26,
                                },

                                heading1: {
                                    color: '#ffffff',
                                    fontSize: 28,
                                    fontWeight: '700',
                                    marginTop: 20,
                                    marginBottom: 12,
                                },

                                heading2: {
                                    color: '#ffffff',
                                    fontSize: 22,
                                    fontWeight: '700',
                                    marginTop: 18,
                                    marginBottom: 10,
                                },

                                heading3: {
                                    color: '#e5e7eb',
                                    fontSize: 18,
                                    fontWeight: '600',
                                    marginTop: 14,
                                    marginBottom: 8,
                                },

                                paragraph: {
                                    color: '#d1d5db',
                                    lineHeight: 24,
                                    marginBottom: 12,
                                },

                                strong: {
                                    color: '#ffffff',
                                    fontWeight: '700',
                                },

                                em: {
                                    color: '#93c5fd',
                                    fontStyle: 'italic',
                                },

                                blockquote: {
                                    backgroundColor: '#1f2937',
                                    borderLeftWidth: 4,
                                    borderLeftColor: '#3b82f6',
                                    paddingHorizontal: 12,
                                    paddingVertical: 10,
                                    marginVertical: 12,
                                    borderRadius: 8,
                                },

                                bullet_list: {
                                    marginVertical: 8,
                                },

                                ordered_list: {
                                    marginVertical: 8,
                                },

                                list_item: {
                                    color: '#d1d5db',
                                    marginBottom: 6,
                                },

                                hr: {
                                    backgroundColor: '#374151',
                                    height: 1,
                                    marginVertical: 16,
                                },

                                link: {
                                    color: '#60a5fa',
                                    textDecorationLine: 'underline',
                                },

                                table: {
                                    borderWidth: 1,
                                    borderColor: '#374151',
                                    marginVertical: 12,
                                },

                                thead: {
                                    backgroundColor: '#111827',
                                },

                                th: {
                                    color: '#ffffff',
                                    padding: 10,
                                    fontWeight: '700',
                                },

                                td: {
                                    color: '#d1d5db',
                                    padding: 10,
                                },

                                code_inline: {
                                    backgroundColor: '#1f2937',
                                    color: '#60a5fa',
                                    paddingHorizontal: 6,
                                    paddingVertical: 2,
                                    borderRadius: 6,
                                    fontFamily: 'monospace',
                                    overflow: 'hidden',
                                },

                                code_block: {
                                    backgroundColor: '#0f172a',
                                    borderWidth: 1,
                                    borderColor: '#1e293b',
                                    borderRadius: 12,
                                    padding: 14,
                                    marginVertical: 12,
                                    fontFamily: 'monospace',
                                },

                                fence: {
                                    backgroundColor: '#0f172a',
                                    borderWidth: 1,
                                    borderColor: '#1e293b',
                                    borderRadius: 12,
                                    padding: 14,
                                    marginVertical: 12,
                                    fontFamily: 'monospace',
                                },
                            }}
                        >
                            {explanation[activeTab]}
                        </Markdown>
                    </View>
                    <View style={styles.footerNoteContainer}>
                        <Feather name="shield" size={12} color="#6b7280" />
                        <Text style={styles.footerNoteText}>
                            DevVault local cache active. Powered by device-local algorithms.
                        </Text>
                    </View>
                </ScrollView>
            ) : (
                <View style={styles.centerContainer}>
                    <Text style={styles.loadingText}>Press regenerate to generate AI insights.</Text>
                </View>
            )}

            {/* Bottom floating Action Buttons */}
            <TouchableOpacity
                style={styles.regenerateButton}
                activeOpacity={0.8}
                onPress={handleRegenerate}
            >
                <Feather name="refresh-cw" size={16} color="#ffffff" style={styles.aiIcon} />
                <Text style={styles.regenerateButtonText}>Regenerate Insights</Text>
            </TouchableOpacity>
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
        paddingHorizontal: 40,
    },
    loadingText: {
        color: '#6b7280',
        fontSize: 13,
        marginTop: 14,
        textAlign: 'center',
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
    backButton: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    regenerateHeaderButton: {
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
    },
    snippetHeaderPanel: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 10,
    },
    snippetTitle: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    snippetMeta: {
        color: '#6b7280',
        fontSize: 12,
        marginTop: 4,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#111827',
        marginHorizontal: 20,
        marginVertical: 10,
        padding: 5,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#1f2937',
        gap: 6,
    },
    tabButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    tabButtonActive: {
        backgroundColor: '#3b82f6',
    },
    tabText: {
        color: '#9ca3af',
        fontSize: 13,
        fontWeight: '600',
    },
    tabTextActive: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    explanationScroll: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 100,
    },
    contentCard: {
        backgroundColor: '#111827',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#1f2937',
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    explanationContent: {
        color: '#f3f4f6',
        fontSize: 14,
        lineHeight: 22,
        fontFamily: 'System',
    },
    footerNoteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        justifyContent: 'center',
        marginTop: 18,
    },
    footerNoteText: {
        color: '#6b7280',
        fontSize: 11,
        textAlign: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        gap: 12,
    },
    errorIcon: {
        marginBottom: 4,
    },
    errorTitle: {
        color: '#f3f4f6',
        fontSize: 16,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#6b7280',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 10,
    },
    errorButton: {
        backgroundColor: '#ef4444',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },
    errorButtonText: {
        color: '#ffffff',
        fontSize: 13,
        fontWeight: 'bold',
    },
    regenerateButton: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: '#3b82f6',
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    aiIcon: {
        marginTop: 1,
    },
    regenerateButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: 'bold',
    },
});
