import { useFiles } from '@/features/files/hooks/useFiles';
import { fileService, LocalFile } from '@/features/files/services/fileService';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FileManagerScreen() {
    const router = useRouter();
    const { diskUsage, initializeFiles } = useFiles();

    const [loading, setLoading] = useState(true);
    const [counts, setCounts] = useState({
        screenshot: 0,
        export: 0,
        template: 0,
        download: 0,
    });
    const [recentFiles, setRecentFiles] = useState<LocalFile[]>([]);

    useFocusEffect(
        React.useCallback(() => {
            const loadData = async () => {
                try {
                    setLoading(true);
                    await initializeFiles();

                    // Read directories
                    const sc = await fileService.readFolderFiles('screenshot');
                    const ex = await fileService.readFolderFiles('export');
                    const tm = await fileService.readFolderFiles('template');
                    const dl = await fileService.readFolderFiles('download');

                    setCounts({
                        screenshot: sc.length,
                        export: ex.length,
                        template: tm.length,
                        download: dl.length,
                    });

                    // Combine and sort to get recent files
                    const combined = [...sc, ...ex, ...tm, ...dl]
                        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                        .slice(0, 5);

                    setRecentFiles(combined);
                } catch (e) {
                    console.error('Error loading file manager stats:', e);
                } finally {
                    setLoading(false);
                }
            };
            loadData();
        }, [initializeFiles])
    );

    // Dynamic disk usage calculations (fixed quota 256MB = 256 * 1024 * 1024 bytes)
    const quota = 256 * 1024 * 1024;
    const progressPercent = Math.min((diskUsage / quota) * 100, 100);
    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.title}>File Manager</Text>
                    <Feather name="folder" size={20} color="#3b82f6" style={styles.folderIcon} />
                </View>
                <Text style={styles.subText}>Browse assets, local screenshots, templates and exports.</Text>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Storage progress panel */}
                    <View style={styles.storagePanel}>
                        <View style={styles.storageHeader}>
                            <Text style={styles.storageTitle}>Storage Used</Text>
                            <Text style={styles.storageValues}>
                                {formatBytes(diskUsage)} / 256 MB
                            </Text>
                        </View>
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${Math.max(progressPercent, 1)}%` }]} />
                        </View>
                        <Text style={styles.storagePercent}>
                            {progressPercent.toFixed(2)}% of capacity used
                        </Text>
                    </View>

                    {/* Folders Container */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Folders</Text>
                    </View>

                    <View style={styles.foldersGrid}>
                        <TouchableOpacity
                            style={styles.folderCard}
                            activeOpacity={0.8}
                            onPress={() => router.push('/files/screenshot')}
                        >
                            <View style={[styles.folderIconWrapper, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                <Feather name="image" size={20} color="#3b82f6" />
                            </View>
                            <Text style={styles.folderName}>Screenshots</Text>
                            <Text style={styles.folderFilesCount}>{counts.screenshot} Files</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.folderCard}
                            activeOpacity={0.8}
                            onPress={() => router.push('/files/export')}
                        >
                            <View style={[styles.folderIconWrapper, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                                <Feather name="external-link" size={20} color="#10b981" />
                            </View>
                            <Text style={styles.folderName}>Exports</Text>
                            <Text style={styles.folderFilesCount}>{counts.export} Files</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.folderCard}
                            activeOpacity={0.8}
                            onPress={() => router.push('/files/template')}
                        >
                            <View style={[styles.folderIconWrapper, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                                <Feather name="layers" size={20} color="#8b5cf6" />
                            </View>
                            <Text style={styles.folderName}>Templates</Text>
                            <Text style={styles.folderFilesCount}>{counts.template} Files</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.folderCard}
                            activeOpacity={0.8}
                            onPress={() => router.push('/files/download')}
                        >
                            <View style={[styles.folderIconWrapper, { backgroundColor: 'rgba(236, 72, 153, 0.1)' }]}>
                                <Feather name="download" size={20} color="#ec4899" />
                            </View>
                            <Text style={styles.folderName}>Downloads</Text>
                            <Text style={styles.folderFilesCount}>{counts.download} Files</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Recent Files Container */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Files</Text>
                    </View>

                    <View style={styles.recentFilesList}>
                        {recentFiles.length === 0 ? (
                            <Text style={styles.emptyText}>No local files saved yet.</Text>
                        ) : (
                            recentFiles.map((file, idx) => {
                                const ext = file.name.split('.').pop() || '';
                                return (
                                    <TouchableOpacity
                                        key={idx}
                                        style={styles.fileRow}
                                        activeOpacity={0.7}
                                        onPress={() => router.push(`/files/${file.type}`)}
                                    >
                                        <View style={styles.fileIconWrapper}>
                                            <Feather
                                                name={file.type === 'screenshot' ? 'image' : 'file-text'}
                                                size={18}
                                                color="#9ca3af"
                                            />
                                        </View>
                                        <View style={styles.fileDetails}>
                                            <Text style={styles.fileName} numberOfLines={1}>
                                                {file.name}
                                            </Text>
                                            <Text style={styles.fileMeta}>
                                                {formatBytes(file.size)} • {file.type}
                                            </Text>
                                        </View>
                                        <Feather name="chevron-right" size={16} color="#4b5563" />
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </ScrollView>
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
    folderIcon: {
        marginTop: 2,
    },
    subText: {
        color: '#6b7280',
        fontSize: 13,
        marginTop: 4,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    storagePanel: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 20,
        marginVertical: 12,
    },
    storageHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    storageTitle: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    storageValues: {
        color: '#9ca3af',
        fontSize: 13,
        fontWeight: 'bold',
    },
    progressBarBg: {
        backgroundColor: '#1f2937',
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 8,
    },
    progressBarFill: {
        backgroundColor: '#3b82f6',
        height: '100%',
        borderRadius: 3,
    },
    storagePercent: {
        color: '#6b7280',
        fontSize: 11,
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginTop: 16,
        marginBottom: 10,
    },
    sectionTitle: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
    },
    foldersGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        gap: 12,
    },
    folderCard: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        padding: 14,
        width: '46%',
        marginLeft: '2%',
        gap: 8,
    },
    folderIconWrapper: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 2,
    },
    folderName: {
        color: '#f3f4f6',
        fontSize: 14,
        fontWeight: 'bold',
    },
    folderFilesCount: {
        color: '#6b7280',
        fontSize: 12,
    },
    recentFilesList: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        marginHorizontal: 20,
        paddingVertical: 4,
    },
    fileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
    },
    fileIconWrapper: {
        marginRight: 12,
        backgroundColor: '#090d16',
        padding: 8,
        borderRadius: 8,
    },
    fileDetails: {
        flex: 1,
    },
    fileName: {
        color: '#f3f4f6',
        fontSize: 13,
        fontWeight: 'bold',
    },
    fileMeta: {
        color: '#6b7280',
        fontSize: 11,
        marginTop: 2,
    },
    emptyText: {
        color: '#6b7280',
        fontSize: 13,
        textAlign: 'center',
        paddingVertical: 20,
    },
});
