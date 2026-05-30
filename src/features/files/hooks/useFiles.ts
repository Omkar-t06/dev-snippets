import { useState, useCallback } from 'react';
import { fileService, LocalFile } from '../services/fileService';

export const useFiles = () => {
    const [files, setFiles] = useState<LocalFile[]>([]);
    const [diskUsage, setDiskUsage] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const initializeFiles = useCallback(async () => {
        try {
            setLoading(true);
            await fileService.ensureDirsExist();
            await fileService.prepopulateTemplates();
            const usage = await fileService.getDiskUsage();
            setDiskUsage(usage);
        } catch (err: any) {
            console.error('Failed to initialize files:', err);
            setError(err.message || 'Error initializing file storage');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchDiskUsage = useCallback(async () => {
        try {
            const usage = await fileService.getDiskUsage();
            setDiskUsage(usage);
        } catch (err: any) {
            console.error('Failed to fetch disk usage:', err);
        }
    }, []);

    const loadFolderFiles = useCallback(
        async (folderType: 'screenshot' | 'export' | 'template' | 'download') => {
            try {
                setLoading(true);
                setError(null);
                const loadedFiles = await fileService.readFolderFiles(folderType);
                setFiles(loadedFiles);
                await fetchDiskUsage();
            } catch (err: any) {
                console.error(`Failed to load folder files (${folderType}):`, err);
                setError(err.message || `Error loading ${folderType}s`);
            } finally {
                setLoading(false);
            }
        },
        [fetchDiskUsage]
    );

    const deleteFile = useCallback(
        async (fileUri: string, currentFolderType?: 'screenshot' | 'export' | 'template' | 'download') => {
            try {
                setLoading(true);
                await fileService.deleteFile(fileUri);
                if (currentFolderType) {
                    const updated = await fileService.readFolderFiles(currentFolderType);
                    setFiles(updated);
                }
                await fetchDiskUsage();
            } catch (err: any) {
                console.error('Failed to delete file:', err);
                setError(err.message || 'Error deleting file');
            } finally {
                setLoading(false);
            }
        },
        [fetchDiskUsage]
    );

    const shareFile = useCallback(async (fileUri: string, title?: string) => {
        try {
            await fileService.shareFile(fileUri, title);
        } catch (err: any) {
            console.error('Failed to share file:', err);
            alert(err.message || 'Error sharing file');
        }
    }, []);

    const exportSnippet = useCallback(
        async (title: string, code: string, format: string) => {
            try {
                setLoading(true);
                const uri = await fileService.exportSnippet(title, code, format);
                await fetchDiskUsage();
                return uri;
            } catch (err: any) {
                console.error('Failed to export snippet:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchDiskUsage]
    );

    const copyFile = useCallback(
        async (
            sourceUri: string,
            targetFolder: 'screenshot' | 'export' | 'template' | 'download',
            customName?: string
        ) => {
            try {
                setLoading(true);
                const newUri = await fileService.copyFile(sourceUri, targetFolder, customName);
                await fetchDiskUsage();
                return newUri;
            } catch (err: any) {
                console.error('Failed to copy file:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchDiskUsage]
    );

    const moveFile = useCallback(
        async (
            sourceUri: string,
            targetFolder: 'screenshot' | 'export' | 'template' | 'download',
            customName?: string
        ) => {
            try {
                setLoading(true);
                const newUri = await fileService.moveFile(sourceUri, targetFolder, customName);
                await fetchDiskUsage();
                return newUri;
            } catch (err: any) {
                console.error('Failed to move file:', err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [fetchDiskUsage]
    );

    return {
        files,
        diskUsage,
        loading,
        error,
        initializeFiles,
        fetchDiskUsage,
        loadFolderFiles,
        deleteFile,
        shareFile,
        exportSnippet,
        copyFile,
        moveFile,
    };
};
