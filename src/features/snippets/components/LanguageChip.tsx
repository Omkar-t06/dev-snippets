import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View } from 'react-native';

interface LanguageChipProps {
    language: string;
    count?: number;
    isSelected: boolean;
    onPress: () => void;
}

export const getLanguageColor = (lang: string): string => {
    const l = lang.toLowerCase();
    if (l.includes('typescript') || l === 'ts') return '#3b82f6'; // Blue
    if (l.includes('javascript') || l === 'js') return '#eab308'; // Yellow
    if (l.includes('react')) return '#22d3ee'; // Cyan
    if (l.includes('python')) return '#10b981'; // Green
    if (l.includes('flutter') || l.includes('dart')) return '#06b6d4'; // Cyan-Blue
    if (l.includes('sql')) return '#a855f7'; // Purple
    if (l.includes('java') || l.includes('kotlin')) return '#f97316'; // Orange
    if (l.includes('c++')) return '#ec4899'; // Pink
    return '#8b5cf6'; // Default Purple
};

export const getLanguageLogo = (lang: string): string => {
    const l = lang.toLowerCase();
    if (l.includes('typescript') || l === 'ts') return 'TS';
    if (l.includes('javascript') || l === 'js') return 'JS';
    if (l.includes('react native')) return 'RN';
    if (l.includes('react')) return 'RE';
    if (l.includes('python')) return 'PY';
    if (l.includes('flutter')) return 'FL';
    if (l.includes('dart')) return 'DA';
    if (l.includes('sql')) return 'SQL';
    if (l.includes('java')) return 'JV';
    if (l.includes('kotlin')) return 'KT';
    if (l.includes('c++')) return 'C++';
    return lang.slice(0, 2).toUpperCase();
};

export const LanguageChip: React.FC<LanguageChipProps> = ({
    language,
    count,
    isSelected,
    onPress,
}) => {
    const color = getLanguageColor(language);
    const logo = getLanguageLogo(language);

    return (
        <TouchableOpacity
            style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
                isSelected && { borderColor: color },
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[styles.avatar, { backgroundColor: color }]}>
                <Text style={styles.avatarText}>{logo}</Text>
            </View>
            <Text style={[styles.label, isSelected ? styles.labelSelected : styles.labelUnselected]}>
                {language}
            </Text>
            {count !== undefined && (
                <View style={[styles.countBadge, isSelected ? { backgroundColor: color } : styles.countBadgeUnselected]}>
                    <Text style={[styles.countText, isSelected ? styles.countTextSelected : styles.countTextUnselected]}>
                        {count}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        marginRight: 8,
        height: 38,
        gap: 6,
    },
    chipSelected: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
    },
    chipUnselected: {
        backgroundColor: '#111827',
        borderColor: '#1f2937',
    },
    avatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#ffffff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
    },
    labelSelected: {
        color: '#ffffff',
    },
    labelUnselected: {
        color: '#9ca3af',
    },
    countBadge: {
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 10,
    },
    countBadgeUnselected: {
        backgroundColor: '#1f2937',
    },
    countText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    countTextSelected: {
        color: '#ffffff',
    },
    countTextUnselected: {
        color: '#9ca3af',
    },
});
