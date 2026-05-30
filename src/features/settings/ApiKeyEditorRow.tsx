import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ApiKeyEditorRowProps {
    apiKey: string;
    apiKeyInput: string;
    setApiKeyInput: (text: string) => void;
    isEditingKey: boolean;
    setIsEditingKey: (value: boolean) => void;
    handleSaveApiKey: () => void;
}

export function ApiKeyEditorRow({
    apiKey,
    apiKeyInput,
    setApiKeyInput,
    isEditingKey,
    setIsEditingKey,
    handleSaveApiKey,
}: ApiKeyEditorRowProps) {
    const getMaskedApiKey = (key: string) => {
        if (!key) return 'Not Configured';
        if (key.length <= 8) return '••••••••';
        return `••••••••${key.slice(-4)}`;
    };

    return (
        <View style={[styles.settingRow, isEditingKey && styles.settingRowVertical]}>
            <View style={styles.settingLabelGroup}>
                <Feather name="key" size={18} color="#9ca3af" />
                <Text style={styles.settingLabel}>API Key</Text>
            </View>

            {isEditingKey ? (
                <View style={styles.keyEditContainer}>
                    <TextInput
                        style={styles.keyInput}
                        value={apiKeyInput}
                        onChangeText={setApiKeyInput}
                        placeholder="Paste your API key here..."
                        placeholderTextColor="#4b5563"
                        secureTextEntry
                        autoFocus
                    />
                    <View style={styles.keyEditButtons}>
                        <TouchableOpacity
                            style={[styles.keyButton, styles.keyButtonCancel]}
                            onPress={() => {
                                setApiKeyInput(apiKey);
                                setIsEditingKey(false);
                            }}
                        >
                            <Text style={styles.keyButtonTextCancel}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.keyButton, styles.keyButtonSave]}
                            onPress={handleSaveApiKey}
                        >
                            <Text style={styles.keyButtonTextSave}>Save</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <TouchableOpacity
                    style={styles.settingValueGroup}
                    onPress={() => setIsEditingKey(true)}
                >
                    <Text style={styles.settingValue} numberOfLines={1}>
                        {getMaskedApiKey(apiKey)}
                    </Text>
                    <Feather name="edit-2" size={14} color="#4b5563" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        minHeight: 52,
    },
    settingRowVertical: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 12,
    },
    settingLabelGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    settingLabel: {
        color: '#f3f4f6',
        fontSize: 14,
        fontWeight: '600',
    },
    settingValue: {
        color: '#9ca3af',
        fontSize: 13,
    },
    settingValueGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    keyEditContainer: {
        width: '100%',
        gap: 10,
    },
    keyInput: {
        backgroundColor: '#090d16',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 10,
        color: '#f3f4f6',
        fontSize: 13,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    keyEditButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
    },
    keyButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    keyButtonCancel: {
        backgroundColor: '#1f2937',
    },
    keyButtonSave: {
        backgroundColor: '#3b82f6',
    },
    keyButtonTextCancel: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: 'bold',
    },
    keyButtonTextSave: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: 'bold',
    },
});