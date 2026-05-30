import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    onFilterPress?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
    value,
    onChangeText,
    placeholder = 'Search snippets...',
    onFilterPress,
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.searchSection}>
                <Feather name="search" size={18} color="#9ca3af" style={styles.searchIcon} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor="#6b7280"
                    value={value}
                    onChangeText={onChangeText}
                    autoCorrect={false}
                />
                {value.length > 0 && (
                    <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearIcon}>
                        <Feather name="x" size={16} color="#9ca3af" />
                    </TouchableOpacity>
                )}
            </View>
            {onFilterPress && (
                <TouchableOpacity style={styles.filterButton} onPress={onFilterPress}>
                    <Feather name="sliders" size={18} color="#3b82f6" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginVertical: 12,
        gap: 10,
    },
    searchSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 14,
        paddingHorizontal: 12,
        height: 48,
    },
    searchIcon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        color: '#f3f4f6',
        fontSize: 15,
        fontFamily: 'System',
        paddingVertical: 8,
    },
    clearIcon: {
        padding: 4,
    },
    filterButton: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 14,
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
