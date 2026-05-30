import { LANGUAGES } from '@/constants/languages';
import { aiService } from '@/features/ai/services/aiService';
import { fileService } from '@/features/files/services/fileService';
import { ApiKeyEditorRow } from '@/features/settings/ApiKeyEditorRow';
import { SettingRow } from '@/features/settings/SettingRow';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


export default function SettingsScreen() {
    const [loading, setLoading] = useState(true);
    const [aiProvider, setAiProvider] = useState('Google Gemini');
    const [apiKey, setApiKey] = useState('');
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [isEditingKey, setIsEditingKey] = useState(false);

    // Preferences state
    const [defaultExportFormat, setDefaultExportFormat] = useState('js');
    const [defaultLanguage, setDefaultLanguage] = useState('TypeScript');
    const [autoSave, setAutoSave] = useState(true);
    const [sortBy, setSortBy] = useState('updatedAt');

    // Storage info
    const [storageSize, setStorageSize] = useState('0 B');

    const loadSettings = async () => {
        try {
            setLoading(true);

            const provider = await aiService.getProvider();
            setAiProvider(provider);

            const key = await aiService.getApiKey();
            if (key) {
                setApiKey(key);
                setApiKeyInput(key);
            } else {
                setApiKey('');
                setApiKeyInput('');
            }

            const format = (await AsyncStorage.getItem('DEVVAULT_DEFAULT_FORMAT')) || 'js';
            setDefaultExportFormat(format);

            const lang = (await AsyncStorage.getItem('DEVVAULT_DEFAULT_LANG')) || 'TypeScript';
            setDefaultLanguage(lang);

            const autosaveVal = await AsyncStorage.getItem('DEVVAULT_AUTOSAVE');
            setAutoSave(autosaveVal !== 'false');

            const sorting = (await AsyncStorage.getItem('DEVVAULT_SORT_BY')) || 'updatedAt';
            setSortBy(sorting);

            const bytes = await fileService.getDiskUsage();
            setStorageSize(formatBytes(bytes));
        } catch (e) {
            console.error('Error loading settings:', e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            loadSettings();
        }, [])
    );

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const handleSaveApiKey = async () => {
        try {
            await aiService.setApiKey(apiKeyInput);
            setApiKey(apiKeyInput);
            setIsEditingKey(false);
            Alert.alert('Success', 'AI API Key securely updated on this device!');
        } catch (e) {
            Alert.alert('Error', 'Failed to store credentials safely.');
        }
    };

    const handleSelectProvider = async (value: string) => {
        await aiService.setProvider(value);
        setAiProvider(value);
    };

    const handleSelectFormat = async (value: string) => {
        await AsyncStorage.setItem('DEVVAULT_DEFAULT_FORMAT', value);
        setDefaultExportFormat(value);
    };

    const handleSelectLanguage = async (value: string) => {
        await AsyncStorage.setItem('DEVVAULT_DEFAULT_LANG', value);
        setDefaultLanguage(value);
    };

    const handleSelectSort = async (value: string) => {
        await AsyncStorage.setItem('DEVVAULT_SORT_BY', value);
        setSortBy(value);
    };

    const handleToggleAutoSave = async (value: boolean) => {
        setAutoSave(value);
        await AsyncStorage.setItem('DEVVAULT_AUTOSAVE', value ? 'true' : 'false');
    };

    const handleClearCache = async () => {
        Alert.alert(
            'Confirm Clear',
            'Are you sure you want to clean exported cache files? Your database snippets will not be affected.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        const exports = await fileService.readFolderFiles('export');
                        for (const f of exports) {
                            await fileService.deleteFile(f.uri);
                        }
                        const usage = await fileService.getDiskUsage();
                        setStorageSize(formatBytes(usage));
                        Alert.alert('Cleared', 'File manager caches cleaned successfully.');
                    },
                },
            ]
        );
    };

    const getSortByLabel = (sortVal: string) => {
        if (sortVal === 'updatedAt') return 'Last Updated';
        if (sortVal === 'title') return 'Title (A-Z)';
        if (sortVal === 'language') return 'Language';
        return sortVal;
    };

    // Configuration Options Mapping
    const providerOptions = [
        { label: 'Google Gemini', value: 'Google Gemini' },
        { label: 'OpenAI', value: 'OpenAI' },
    ];

    const formatOptions = [
        { label: '.js', value: 'js' },
        { label: '.json', value: 'json' },
        { label: '.txt', value: 'txt' },
    ];

    const languageOptions = LANGUAGES.map((lang) => ({ label: lang, value: lang }));

    const sortOptions = [
        { label: 'Last Updated', value: 'updatedAt' },
        { label: 'Title (A-Z)', value: 'title' },
        { label: 'Language', value: 'language' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#090d16" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.title}>Settings</Text>
                    <Feather name="settings" size={20} color="#8b5cf6" style={styles.settingsIcon} />
                </View>
                <Text style={styles.subText}>Configure local parameters, API keys and preferences.</Text>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>

                    {/* Appearance Section */}
                    <Text style={styles.sectionHeader}>Appearance</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow icon="moon" label="Theme" valueText="Obsidian Dark" />
                    </View>

                    {/* AI Configuration Section */}
                    <Text style={styles.sectionHeader}>AI Settings</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow
                            icon="cpu"
                            label="AI Provider"
                            valueText={aiProvider}
                            isAccent
                            options={providerOptions}
                            onSelectOption={handleSelectProvider}
                        />
                        <ApiKeyEditorRow
                            apiKey={apiKey}
                            apiKeyInput={apiKeyInput}
                            setApiKeyInput={setApiKeyInput}
                            isEditingKey={isEditingKey}
                            setIsEditingKey={setIsEditingKey}
                            handleSaveApiKey={handleSaveApiKey}
                        />
                    </View>

                    {/* General Preferences Section */}
                    <Text style={styles.sectionHeader}>Preferences</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow
                            icon="file-text"
                            label="Default Export Format"
                            valueText={`.${defaultExportFormat}`}
                            isAccent
                            options={formatOptions}
                            onSelectOption={handleSelectFormat}
                        />
                        <SettingRow
                            icon="code"
                            label="Default Language"
                            valueText={defaultLanguage}
                            isAccent
                            options={languageOptions}
                            onSelectOption={handleSelectLanguage}
                        />
                        <SettingRow
                            icon="bar-chart-2"
                            label="Sort By"
                            valueText={getSortByLabel(sortBy)}
                            isAccent
                            options={sortOptions}
                            onSelectOption={handleSelectSort}
                        />
                        <SettingRow
                            icon="save"
                            label="Auto Save Updates"
                            hasSwitch
                            switchValue={autoSave}
                            onSwitchChange={handleToggleAutoSave}
                        />
                    </View>

                    {/* Resources & Cache Clear Section */}
                    <Text style={styles.sectionHeader}>Maintenance</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow
                            icon="trash-2"
                            iconColor="#ef4444"
                            label="Clear File Manager Caches"
                            onPress={handleClearCache}
                        />
                    </View>

                    {/* About Section */}
                    <Text style={styles.sectionHeader}>About</Text>
                    <View style={styles.sectionCard}>
                        <SettingRow icon="hard-drive" label="Disk Space Allocated" valueText={storageSize} />
                        <SettingRow icon="info" label="About DevVault" valueText="v1.0.0" />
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
    settingsIcon: {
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
    sectionHeader: {
        color: '#6b7280',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginTop: 20,
        marginBottom: 8,
        paddingHorizontal: 20,
    },
    sectionCard: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        marginHorizontal: 20,
        overflow: 'hidden',
    },
});