import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Modal,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

interface DropdownOption {
    label: string;
    value: string;
}

interface SettingRowProps {
    icon: keyof typeof Feather.glyphMap;
    iconColor?: string;
    label: string;
    valueText?: string;
    isAccent?: boolean;
    hasSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    options?: DropdownOption[];
    onSelectOption?: (value: string) => void;
    onPress?: () => void;
}

export function SettingRow({
    icon,
    iconColor = '#9ca3af',
    label,
    valueText,
    isAccent = false,
    hasSwitch = false,
    switchValue,
    onSwitchChange,
    options,
    onSelectOption,
    onPress,
}: SettingRowProps) {
    const [pickerVisible, setPickerVisible] = useState(false);

    const isSelectable = !!options && !!onSelectOption;
    const handleRowPress = () => {
        if (isSelectable) {
            setPickerVisible(true);
        } else if (onPress) {
            onPress();
        }
    };

    return (
        <>
            <TouchableOpacity
                style={styles.settingRow}
                onPress={handleRowPress}
                disabled={!isSelectable && !onPress}
                activeOpacity={0.7}
            >
                <View style={styles.settingLabelGroup}>
                    <Feather name={icon} size={18} color={iconColor} />
                    <Text style={[styles.settingLabel, iconColor !== '#9ca3af' && { color: iconColor }]}>
                        {label}
                    </Text>
                </View>

                {hasSwitch ? (
                    <Switch
                        value={switchValue}
                        onValueChange={onSwitchChange}
                        trackColor={{ false: '#1f2937', true: 'rgba(59, 130, 246, 0.4)' }}
                        thumbColor={switchValue ? '#3b82f6' : '#9ca3af'}
                    />
                ) : (
                    <View style={styles.settingValueGroup}>
                        {valueText && (
                            <Text style={isAccent ? styles.settingValueAccent : styles.settingValue}>
                                {valueText}
                            </Text>
                        )}
                        {(isSelectable || onPress) && (
                            <Feather name="chevron-right" size={14} color="#4b5563" />
                        )}
                    </View>
                )}
            </TouchableOpacity>

            {/* Reusable Dropdown Picker Modal */}
            {isSelectable && (
                <Modal
                    visible={pickerVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setPickerVisible(false)}
                >
                    <TouchableWithoutFeedback onPress={() => setPickerVisible(false)}>
                        <View style={styles.modalOverlay}>
                            <TouchableWithoutFeedback>
                                <View style={styles.modalContent}>
                                    <Text style={styles.modalTitle}>{label}</Text>
                                    {options.map((option) => (
                                        <TouchableOpacity
                                            key={option.value}
                                            style={styles.optionButton}
                                            onPress={() => {
                                                onSelectOption(option.value);
                                                setPickerVisible(false);
                                            }}
                                        >
                                            <Text style={styles.optionText}>{option.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </TouchableWithoutFeedback>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </>
    );
}

const styles = StyleSheet.create({
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
        minHeight: 52,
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
    settingValueGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    settingValue: {
        color: '#9ca3af',
        fontSize: 13,
    },
    settingValueAccent: {
        color: '#3b82f6',
        fontSize: 13,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#111827',
        borderWidth: 1,
        borderColor: '#1f2937',
        borderRadius: 16,
        width: '85%',
        padding: 16,
    },
    modalTitle: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    optionButton: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937',
        alignItems: 'center',
    },
    optionText: {
        color: '#f3f4f6',
        fontSize: 14,
    },
});