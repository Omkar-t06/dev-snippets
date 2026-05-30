import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import {
    DEVVAULT_DIR,
    SCREENSHOTS_DIR,
    EXPORTS_DIR,
    TEMPLATES_DIR,
    DOWNLOADS_DIR,
} from '@/storage/filesystem/directories';
import { filesRepository } from '@/database/repositories/filesRepository';

export interface LocalFile {
    name: string;
    uri: string;
    size: number;
    type: 'screenshot' | 'export' | 'template' | 'download';
    createdAt: string;
}

const TEMPLATE_SNIPPETS = [
    {
        name: 'useFetch.ts',
        content: `import { useState, useEffect } from 'react';

export function useFetch<T>(url: string) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        fetch(url)
            .then(res => res.json())
            .then(data => {
                if (isMounted) {
                    setData(data);
                    setLoading(false);
                }
            })
            .catch(err => {
                if (isMounted) {
                    setError(err.message || 'Error occurred');
                    setLoading(false);
                }
            });
        return () => {
            isMounted = false;
        };
    }, [url]);

    return { data, loading, error };
}`,
    },
    {
        name: 'authMiddleware.js',
        content: `const jwt = require('jsonwebtoken');

module.exports = function authMiddleware(req, res, next) {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (ex) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};`,
    },
    {
        name: 'sqlite-crud.sql',
        content: `-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'developer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed basic developer account
INSERT OR IGNORE INTO users (username, email, role) 
VALUES ('dev_ninja', 'ninja@devvault.app', 'admin');

-- Fetch all users
SELECT * FROM users ORDER BY created_at DESC;`,
    },
    {
        name: 'decorator_logger.py',
        content: `import time
import functools

def log_execution_time(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.perf_counter()
        result = func(*args, **kwargs)
        end_time = time.perf_counter()
        execution_time = end_time - start_time
        print(f"[LOG] {func.__name__} executed in {execution_time:.6f} seconds.")
        return result
    return wrapper`,
    },
];

export const fileService = {
    async ensureDirsExist() {
        const directories = [
            DEVVAULT_DIR,
            SCREENSHOTS_DIR,
            EXPORTS_DIR,
            TEMPLATES_DIR,
            DOWNLOADS_DIR,
        ];

        for (const dir of directories) {
            const info = await FileSystem.getInfoAsync(dir);
            if (!info.exists) {
                await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
            }
        }
    },

    async prepopulateTemplates() {
        await this.ensureDirsExist();

        for (const template of TEMPLATE_SNIPPETS) {
            const fileUri = `${TEMPLATES_DIR}${template.name}`;
            const info = await FileSystem.getInfoAsync(fileUri);

            if (!info.exists) {
                await FileSystem.writeAsStringAsync(fileUri, template.content);

                // Add to SQL database if not exists
                const dbFiles = await filesRepository.getAll('template');
                const fileExistsInDb = dbFiles.some(f => f.fileName === template.name);

                if (!fileExistsInDb) {
                    await filesRepository.create({
                        fileName: template.name,
                        fileUri: fileUri,
                        fileType: 'template',
                        createdAt: new Date().toISOString(),
                    });
                }
            }
        }
    },

    async attachScreenshot(snippetId: number, sourceUri: string) {
        await this.ensureDirsExist();

        const ext = sourceUri.split('.').pop() || 'png';
        const fileName = `screenshot_${Date.now()}.${ext}`;
        const targetUri = `${SCREENSHOTS_DIR}${fileName}`;

        await FileSystem.copyAsync({
            from: sourceUri,
            to: targetUri,
        });

        // Save reference in SQL database
        await filesRepository.create({
            snippetId,
            fileName,
            fileUri: targetUri,
            fileType: 'screenshot',
            createdAt: new Date().toISOString(),
        });

        return targetUri;
    },

    async exportSnippet(snippetTitle: string, code: string, format: string) {
        await this.ensureDirsExist();

        const cleanTitle = snippetTitle
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '_')
            .slice(0, 30);
        const fileName = `${cleanTitle}.${format}`;
        const fileUri = `${EXPORTS_DIR}${fileName}`;

        await FileSystem.writeAsStringAsync(fileUri, code);

        // Save record in database
        await filesRepository.create({
            fileName,
            fileUri,
            fileType: 'export',
            createdAt: new Date().toISOString(),
        });

        return fileUri;
    },

    async saveCodeFile(fileName: string, content: string) {
        await this.ensureDirsExist();
        const fileUri = `${EXPORTS_DIR}${fileName}`;
        await FileSystem.writeAsStringAsync(fileUri, content);

        await filesRepository.create({
            fileName,
            fileUri,
            fileType: 'export',
            createdAt: new Date().toISOString(),
        });

        return fileUri;
    },

    async getDiskUsage() {
        await this.ensureDirsExist();
        let totalSize = 0;
        const folders = [SCREENSHOTS_DIR, EXPORTS_DIR, TEMPLATES_DIR, DOWNLOADS_DIR];

        for (const folder of folders) {
            const contents = await FileSystem.readDirectoryAsync(folder);
            for (const file of contents) {
                const info = await FileSystem.getInfoAsync(`${folder}${file}`);
                if (info.exists && !info.isDirectory) {
                    totalSize += info.size;
                }
            }
        }
        return totalSize; // in bytes
    },

    async readFolderFiles(folderType: 'screenshot' | 'export' | 'template' | 'download'): Promise<LocalFile[]> {
        await this.ensureDirsExist();
        let folderUri = EXPORTS_DIR;
        if (folderType === 'screenshot') folderUri = SCREENSHOTS_DIR;
        else if (folderType === 'template') folderUri = TEMPLATES_DIR;
        else if (folderType === 'download') folderUri = DOWNLOADS_DIR;

        const contents = await FileSystem.readDirectoryAsync(folderUri);
        const filesList: LocalFile[] = [];

        for (const file of contents) {
            const info = await FileSystem.getInfoAsync(`${folderUri}${file}`);
            if (info.exists && !info.isDirectory) {
                filesList.push({
                    name: file,
                    uri: `${folderUri}${file}`,
                    size: info.size,
                    type: folderType,
                    createdAt: new Date(info.modificationTime * 1000).toISOString(),
                });
            }
        }
        return filesList.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async deleteFile(fileUri: string) {
        const info = await FileSystem.getInfoAsync(fileUri);
        if (info.exists) {
            await FileSystem.deleteAsync(fileUri);
        }
        // Remove from database too
        await filesRepository.deleteByUri(fileUri);
    },

    async shareFile(fileUri: string, title?: string) {
        const isAvailable = await Sharing.isAvailableAsync();
        if (!isAvailable) {
            throw new Error('Sharing is not available on this device');
        }
        await Sharing.shareAsync(fileUri, {
            dialogTitle: title || 'Share DevVault Resource',
            mimeType: 'text/plain',
        });
    },

    async copyFile(sourceUri: string, targetFolderType: 'screenshot' | 'export' | 'template' | 'download', customName?: string) {
        await this.ensureDirsExist();

        let targetFolderUri = EXPORTS_DIR;
        if (targetFolderType === 'screenshot') targetFolderUri = SCREENSHOTS_DIR;
        else if (targetFolderType === 'template') targetFolderUri = TEMPLATES_DIR;
        else if (targetFolderType === 'download') targetFolderUri = DOWNLOADS_DIR;

        const fileName = customName || sourceUri.split('/').pop() || `file_${Date.now()}`;
        const targetUri = `${targetFolderUri}${fileName}`;

        await FileSystem.copyAsync({
            from: sourceUri,
            to: targetUri,
        });

        // Add file entry in SQLite
        await filesRepository.create({
            fileName,
            fileUri: targetUri,
            fileType: targetFolderType,
            createdAt: new Date().toISOString(),
        });

        return targetUri;
    },

    async moveFile(sourceUri: string, targetFolderType: 'screenshot' | 'export' | 'template' | 'download', customName?: string) {
        await this.ensureDirsExist();

        let targetFolderUri = EXPORTS_DIR;
        if (targetFolderType === 'screenshot') targetFolderUri = SCREENSHOTS_DIR;
        else if (targetFolderType === 'template') targetFolderUri = TEMPLATES_DIR;
        else if (targetFolderType === 'download') targetFolderUri = DOWNLOADS_DIR;

        const fileName = customName || sourceUri.split('/').pop() || `file_${Date.now()}`;
        const targetUri = `${targetFolderUri}${fileName}`;

        // Perform move operation
        await FileSystem.moveAsync({
            from: sourceUri,
            to: targetUri,
        });

        // Update database: delete old path record and insert new path record
        await filesRepository.deleteByUri(sourceUri);
        await filesRepository.create({
            fileName,
            fileUri: targetUri,
            fileType: targetFolderType,
            createdAt: new Date().toISOString(),
        });

        return targetUri;
    },
};
