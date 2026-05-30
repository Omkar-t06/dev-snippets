import { useFiles } from '@/features/files/hooks/useFiles';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FolderDetailsScreen() {
    const { folder } = useLocalSearchParams();
    const router = useRouter();
    const folderType = folder as 'screenshot' | 'export' | 'template' | 'download';

    const {
        files,
        loading,
        error,
        loadFolderFiles,
        deleteFile,
        shareFile,
        copyFile,
        moveFile,
    } = useFiles();

    const [selectedFileUri, setSelectedFileUri] = useState<string | null>(null);

    useEffect(() => {
        if (folderType) {
            loadFolderFiles(folderType);
        }
    }, [folderType]);

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const handleShare = async (uri: string, name: string) => {
        await shareFile(uri, name);
    };

    const handleDelete = (uri: string) => {
        Alert.alert(
            'Delete File',
            'Are you sure you want to permanently delete this file from local storage?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteFile(uri, folderType);
                    },
                },
            ]
        );
    };

    const handleTransfer = (uri: string, action: 'copy' | 'move') => {
        const foldersList = (
            [
                { label: 'Screenshots', type: 'screenshot' },
                { label: 'Exports', type: 'export' },
                { label: 'Templates', type: 'template' },
                { label: 'Downloads', type: 'download' },
            ] as const
        ).filter(item => item.type !== folderType);

        Alert.alert(
            `${action === 'copy' ? 'Copy' : 'Move'} File`,
            `Choose target folder to ${action} this file to:`,
            [
                ...foldersList.map(item => ({
                    text: item.label,
                    onPress: async () => {
                        try {
                            if (action === 'copy') {
                                await copyFile(uri, item.type);
                                Alert.alert('Success', `File copied successfully to ${item.label}`);
                            } else {
                                await moveFile(uri, item.type);
                                Alert.alert('Success', `File moved successfully to ${item.label}`);
                                // Refresh current folder
                                loadFolderFiles(folderType);
                            }
                        } catch (err) {
                            Alert.alert('Error', `Transfer operation failed.`);
                        }
                    },
                })),
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const getFolderTitle = (type: string) => {
        if (type === 'screenshot') return 'Screenshots';
        if (type === 'export') return 'Exports';
        if (type === 'template') return 'Templates';
        if (type === 'download') return 'Downloads';
        return 'Files';
    };

    const getFolderIcon = (type: string) => {
        if (type === 'screenshot') return 'image';
        if (type === 'export') return 'external-link';
        if (type === 'template') return 'layers';
        return 'download';
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={20} color="#ffffff" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{getFolderTitle(folderType)}</Text>
                    <Feather name={getFolderIcon(folderType)} size={16} color="#3b82f6" />
                </View>
                <View style={{ width: 40 }} />
            </View>

            {loading && files.length === 0 ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : (
                <FlatList
                    data={files}
                    keyExtractor={item => item.uri}
                    renderItem={({ item }) => {
                        const isExpanded = selectedFileUri === item.uri;
                        return (
                            <View style={[styles.fileCard, isExpanded && styles.fileCardExpanded]}>
                                <TouchableOpacity
                                    style={styles.fileHeader}
                                    activeOpacity={0.7}
                                    onPress={() => setSelectedFileUri(isExpanded ? null : item.uri)}
                                >
                                    <View style={styles.fileIconWrapper}>
                                        <Feather
                                            name={folderType === 'screenshot' ? 'image' : 'file-text'}
                                            size={20}
                                            color="#9ca3af"
                                        />
                                    </View>
                                    <View style={styles.fileDetails}>
                                        <Text style={styles.fileName} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                        <Text style={styles.fileMeta}>
                                            {formatBytes(item.size)} •{' '}
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </Text>
                                    </View>
                                    <Feather
                                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                        size={18}
                                        color="#4b5563"
                                    />
                                </TouchableOpacity>

                                {isExpanded && (
                                    <View style={styles.actionRow}>
                                        <TouchableOpacity
                                            style={styles.actionButton}
                                            onPress={() => handleShare(item.uri, item.name)}
                                        >
                                            <Feather name="share-2" size={16} color="#3b82f6" />
                                            <Text style={[styles.actionText, { color: '#3b82f6' }]}>Share</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.actionButton}
                                            onPress={() => handleTransfer(item.uri, 'copy')}
                                        >
                                            <Feather name="copy" size={16} color="#10b981" />
                                            <Text style={[styles.actionText, { color: '#10b981' }]}>Copy</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.actionButton}
                                            onPress={() => handleTransfer(item.uri, 'move')}
                                        >
                                            <Feather name="folder-plus" size={16} color="#8b5cf6" />
                                            <Text style={[styles.actionText, { color: '#8b5cf6' }]}>Move</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.actionButton}
                                            onPress={() => handleDelete(item.uri)}
                                        >
                                            <Feather name="trash-2" size={16} color="#ef4444" />
                                            <Text style={[styles.actionText, { color: '#ef4444' }]}>Delete</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        );
                    }}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <View style={styles.emptyIconContainer}>
                                <Feather name="folder" size={40} color="#4b5563" />
                            </View>
                            <Text style={styles.emptyTitle}>This Folder is Empty</Text>
                            <Text style={styles.emptySubText}>
                                Save files, attach snapshots or export scripts to populate this directory.
                            </Text>
                        </View>
                    }
                    contentContainerStyle={styles.listContent}
                />
            )}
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
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    title: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingTop: 16,
        paddingBottom: 40,
    },
    fileCard: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        marginHorizontal: 16,
        marginVertical: 6,
        overflow: 'hidden',
    },
    fileCardExpanded: {
        borderColor: '#1f2937',
    },
    fileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    fileIconWrapper: {
        marginRight: 14,
        backgroundColor: '#090d16',
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#1f2937',
    },
    fileDetails: {
        flex: 1,
    },
    fileName: {
        color: '#f3f4f6',
        fontSize: 14,
        fontWeight: 'bold',
    },
    fileMeta: {
        color: '#6b7280',
        fontSize: 12,
        marginTop: 2,
    },
    actionRow: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#1f2937',
        backgroundColor: '#0d131f',
        paddingVertical: 10,
        paddingHorizontal: 8,
        justifyContent: 'space-around',
    },
    actionButton: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    actionText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingVertical: 120,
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
