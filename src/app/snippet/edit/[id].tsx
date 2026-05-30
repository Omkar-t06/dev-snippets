import { LANGUAGES } from '@/constants/languages';
import { FileItem } from '@/database/models/FileItem';
import { filesRepository } from '@/database/repositories/filesRepository';
import { fileService } from '@/features/files/services/fileService';
import AppCodeEditor, { LANGUAGE_MAP } from '@/features/snippets/components/AppCodeEditor';
import { useSnippets } from '@/features/snippets/hooks/useSnippets';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditSnippetScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const snippetId = parseInt(id as string, 10);

    const { updateSnippet } = useSnippets();

    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState('');
    const [language, setLanguage] = useState('TypeScript');
    const [showLangDropdown, setShowLangDropdown] = useState(false);
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [code, setCode] = useState('');
    const [createdAt, setCreatedAt] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);

    // Existing attachments & new attachments picked
    const [existingAttachments, setExistingAttachments] = useState<FileItem[]>([]);
    const [newAttachments, setNewAttachments] = useState<Array<{ name: string; uri: string; size: number }>>([]);

    useEffect(() => {
        const loadSnippet = async () => {
            try {
                setLoading(true);
                const { snippetRepository } = require('@/database/repositories/snippetsRepository');
                const data = await snippetRepository.getById(snippetId);
                if (data) {
                    setTitle(data.title);
                    setLanguage(data.language);
                    setTags(data.tags || []);
                    setCode(data.code);
                    setCreatedAt(data.createdAt);
                    setIsFavorite(data.isFavorite);

                    // Load attachments
                    const files = await filesRepository.getForSnippet(snippetId);
                    setExistingAttachments(files);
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
        if (snippetId) {
            loadSnippet();
        }
    }, [snippetId]);
    const editorLanguage = LANGUAGE_MAP[language] ?? 'typescript';

    const handleAddTag = () => {
        const cleaned = tagInput.trim().toLowerCase().replace(/#/g, '');
        if (cleaned && !tags.includes(cleaned)) {
            setTags([...tags, cleaned]);
            setTagInput('');
        }
    };

    const handleRemoveTag = (index: number) => {
        setTags(tags.filter((_, idx) => idx !== index));
    };

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Camera roll permissions are needed to attach screenshots.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            const size = asset.fileSize || 100 * 1024;
            const name = asset.fileName || `picked_image_${Date.now()}.png`;

            setNewAttachments([...newAttachments, { name, uri: asset.uri, size }]);
        }
    };

    const handleRemoveNewAttachment = (index: number) => {
        setNewAttachments(newAttachments.filter((_, idx) => idx !== index));
    };

    const handleRemoveExistingAttachment = (fileId: number, fileUri: string) => {
        Alert.alert(
            'Delete Attachment',
            'Are you sure you want to permanently delete this screenshot attachment?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await fileService.deleteFile(fileUri);
                            setExistingAttachments(existingAttachments.filter(f => f.id !== fileId));
                        } catch (err) {
                            Alert.alert('Error', 'Failed to delete attachment.');
                        }
                    },
                },
            ]
        );
    };

    const handleUpdate = async () => {
        if (!title.trim()) {
            Alert.alert('Validation Error', 'Snippet title is required.');
            return;
        }
        if (!code.trim()) {
            Alert.alert('Validation Error', 'Code block content cannot be empty.');
            return;
        }

        try {
            // 1. Update snippet in SQLite database
            await updateSnippet({
                id: snippetId,
                title: title.trim(),
                code,
                language,
                tags,
                isFavorite,
                createdAt,
                updatedAt: new Date().toISOString(),
            });

            // 2. Attach any new screenshots
            for (const item of newAttachments) {
                await fileService.attachScreenshot(snippetId, item.uri);
            }

            Alert.alert('Success', 'Snippet updated successfully!', [
                {
                    text: 'OK',
                    onPress: () => {
                        router.replace(`/snippet/${snippetId}`);
                    },
                },
            ]);
        } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to update snippet');
        }
    };

    const formatBytes = (bytes: number) => {
        return (bytes / 1024).toFixed(1) + ' KB';
    };

    if (loading) {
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
                <TouchableOpacity style={styles.toolbarButton} onPress={() => router.back()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Snippet</Text>
                <TouchableOpacity style={styles.toolbarButtonSave} onPress={handleUpdate}>
                    <Text style={styles.saveText}>Update</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
                    {/* Title */}
                    <Text style={styles.inputLabel}>Title</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="React Fetch Hook"
                        placeholderTextColor="#4b5563"
                        value={title}
                        onChangeText={setTitle}
                    />

                    {/* Language Dropdown */}
                    <Text style={styles.inputLabel}>Language</Text>
                    <TouchableOpacity
                        style={styles.dropdownSelector}
                        activeOpacity={0.8}
                        onPress={() => setShowLangDropdown(!showLangDropdown)}
                    >
                        <Text style={styles.dropdownValue}>{language}</Text>
                        <Feather name={showLangDropdown ? 'chevron-up' : 'chevron-down'} size={18} color="#9ca3af" />
                    </TouchableOpacity>

                    {showLangDropdown && (
                        <View style={styles.dropdownList}>
                            {LANGUAGES.map((lang, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    style={[styles.dropdownItem, lang === language && styles.dropdownItemActive]}
                                    onPress={() => {
                                        setLanguage(lang);
                                        setShowLangDropdown(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.dropdownItemText,
                                            lang === language && styles.dropdownItemTextActive,
                                        ]}
                                    >
                                        {lang}
                                    </Text>
                                    {lang === language && <Feather name="check" size={14} color="#3b82f6" />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Tags */}
                    <Text style={styles.inputLabel}>Tags</Text>
                    <View style={styles.tagInputSection}>
                        <TextInput
                            style={styles.tagInput}
                            placeholder="Add tags (e.g. hooks, database)"
                            placeholderTextColor="#4b5563"
                            value={tagInput}
                            onChangeText={setTagInput}
                            onSubmitEditing={handleAddTag}
                            autoCapitalize="none"
                        />
                        <TouchableOpacity style={styles.addTagButton} onPress={handleAddTag}>
                            <Feather name="plus" size={18} color="#ffffff" />
                        </TouchableOpacity>
                    </View>

                    {tags.length > 0 && (
                        <View style={styles.tagsContainer}>
                            {tags.map((tag, idx) => (
                                <View key={idx} style={styles.tagChip}>
                                    <Text style={styles.tagChipText}>#{tag}</Text>
                                    <TouchableOpacity style={styles.removeTagChip} onPress={() => handleRemoveTag(idx)}>
                                        <Feather name="x" size={10} color="#9ca3af" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Code Monospace Editor */}
                    <Text style={styles.inputLabel}>Code Content</Text>
                    <AppCodeEditor
                        value={code}
                        onChange={setCode}
                        language={editorLanguage}
                        minHeight={250}
                        placeholder="Write code here..."
                    />

                    {/* Existing Attachments Section */}
                    {existingAttachments.length > 0 && (
                        <View>
                            <Text style={styles.inputLabel}>Existing Attachments</Text>
                            {existingAttachments.map((file, idx) => (
                                <View key={idx} style={styles.attachmentRow}>
                                    <View style={styles.attachmentDetails}>
                                        <Feather name="image" size={16} color="#3b82f6" />
                                        <Text style={styles.attachmentName} numberOfLines={1}>
                                            {file.fileName}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleRemoveExistingAttachment(file.id!, file.fileUri)}
                                        style={styles.removeAttachment}
                                    >
                                        <Feather name="trash-2" size={16} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* New Attachments */}
                    <Text style={styles.inputLabel}>New Attachments</Text>
                    {newAttachments.map((file, idx) => (
                        <View key={idx} style={styles.attachmentRow}>
                            <View style={styles.attachmentDetails}>
                                <Feather name="image" size={16} color="#10b981" />
                                <Text style={styles.attachmentName} numberOfLines={1}>
                                    {file.name}
                                </Text>
                                <Text style={styles.attachmentSize}>({formatBytes(file.size)})</Text>
                            </View>
                            <TouchableOpacity onPress={() => handleRemoveNewAttachment(idx)} style={styles.removeAttachment}>
                                <Feather name="x" size={16} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    ))}

                    <TouchableOpacity style={styles.addAttachmentButton} onPress={handlePickImage}>
                        <Feather name="paperclip" size={16} color="#3b82f6" />
                        <Text style={styles.addAttachmentButtonText}>Attach New Screenshot</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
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
    toolbarButton: {
        width: 60,
    },
    toolbarButtonSave: {
        width: 60,
        alignItems: 'flex-end',
    },
    cancelText: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: 'bold',
    },
    headerTitle: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    saveText: {
        color: '#3b82f6',
        fontSize: 14,
        fontWeight: 'bold',
    },
    formContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 40,
    },
    inputLabel: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 18,
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        color: '#f3f4f6',
        fontSize: 15,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    dropdownSelector: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        color: '#f3f4f6',
        paddingHorizontal: 14,
        paddingVertical: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownValue: {
        color: '#f3f4f6',
        fontSize: 15,
    },
    dropdownList: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        marginTop: 6,
        overflow: 'hidden',
    },
    dropdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
    },
    dropdownItemActive: {
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
    },
    dropdownItemText: {
        color: '#9ca3af',
        fontSize: 14,
    },
    dropdownItemTextActive: {
        color: '#3b82f6',
        fontWeight: 'bold',
    },
    tagInputSection: {
        flexDirection: 'row',
        gap: 8,
    },
    tagInput: {
        flex: 1,
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        color: '#f3f4f6',
        fontSize: 15,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    addTagButton: {
        backgroundColor: '#3b82f6',
        borderRadius: 12,
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 10,
    },
    tagChip: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: '#1f2937',
        paddingLeft: 10,
        paddingRight: 6,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    tagChipText: {
        color: '#9ca3af',
        fontSize: 12,
    },
    removeTagChip: {
        padding: 2,
    },
    codeEditorContainer: {
        backgroundColor: '#090d16',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        padding: 12,
        minHeight: 180,
    },
    codeEditor: {
        color: '#9ca3af',
        fontFamily: 'Courier',
        fontSize: 13,
        lineHeight: 18,
        textAlignVertical: 'top',
        height: '100%',
        minHeight: 160,
    },
    attachmentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 8,
    },
    attachmentDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    attachmentName: {
        color: '#f3f4f6',
        fontSize: 13,
        fontWeight: 'bold',
        maxWidth: '65%',
    },
    attachmentSize: {
        color: '#6b7280',
        fontSize: 11,
    },
    removeAttachment: {
        padding: 4,
    },
    addAttachmentButton: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 12,
        paddingVertical: 14,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
        marginTop: 6,
        borderStyle: 'dashed',
    },
    addAttachmentButtonText: {
        color: '#3b82f6',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
