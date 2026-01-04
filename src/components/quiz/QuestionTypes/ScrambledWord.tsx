import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Question } from '../../../types/quiz';

import { useColorScheme } from 'nativewind';

interface ScrambledWordProps {
    question: Question;
    onAnswer: (answer: string) => void;
    disabled?: boolean;
}

export default function ScrambledWord({ question, onAnswer, disabled }: ScrambledWordProps) {
    const [selectedLetters, setSelectedLetters] = useState<{ letter: string; index: number }[]>([]);
    const [availableLetters, setAvailableLetters] = useState<{ letter: string; index: number }[]>([]);
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    useEffect(() => {
        // Initialize available letters with unique indices to handle duplicate letters
        setAvailableLetters(question.options.map((l, i) => ({ letter: l, index: i })));
        setSelectedLetters([]);
    }, [question]);

    const handleSelectLetter = (item: { letter: string; index: number }) => {
        if (disabled) return;
        setAvailableLetters(prev => prev.filter(l => l.index !== item.index));
        setSelectedLetters(prev => [...prev, item]);
    };

    const handleDeselectLetter = (item: { letter: string; index: number }) => {
        if (disabled) return;
        setSelectedLetters(prev => prev.filter(l => l.index !== item.index));
        setAvailableLetters(prev => [...prev, item]);
    };

    const handleSubmit = () => {
        const formedWord = selectedLetters.map(l => l.letter).join('');
        onAnswer(formedWord);
    };

    const handleClear = () => {
        setSelectedLetters([]);
        setAvailableLetters(question.options.map((l, i) => ({ letter: l, index: i })));
    };

    return (
        <View style={{ width: '100%' }}>
            {/* Answer Display Area */}
            <View style={{
                minHeight: 80, // Flexible height
                paddingVertical: 16, // Add padding for wrap content
                backgroundColor: isDark ? '#27272A' : '#F4F4F5', // zinc-800 : zinc-100
                borderRadius: 16,
                marginBottom: 32,
                flexDirection: 'row',
                flexWrap: 'wrap', // Allow wrapping
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: isDark ? '#3F3F46' : '#E4E4E7', // zinc-700 : zinc-200
                borderStyle: 'dashed',
                gap: 8,
                paddingHorizontal: 8
            }}>
                {selectedLetters.length === 0 ? (
                    <Text style={{ color: isDark ? '#71717A' : '#A1A1AA', fontSize: 18 }}>Harfleri seçin...</Text>
                ) : (
                    selectedLetters.map((item, i) => (
                        <TouchableOpacity
                            key={`selected-${item.index}`}
                            onPress={() => handleDeselectLetter(item)}
                        >
                            <View
                                style={{
                                    width: 40,
                                    height: 40,
                                    backgroundColor: '#4F46E5', // indigo-600
                                    borderRadius: 8,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 4,
                                    elevation: 2
                                }}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>{item.letter}</Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </View>

            {/* Letter Pool */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 32 }}>
                {question.options.map((letter, i) => {
                    const isUsed = !availableLetters.some(al => al.index === i);

                    if (isUsed) {
                        return (
                            <View key={`placeholder-${i}`} style={{ width: 48, height: 48, backgroundColor: isDark ? '#27272A' : '#F4F4F5', borderRadius: 12, opacity: 0.3 }} />
                        );
                    }

                    return (
                        <TouchableOpacity
                            key={`pool-${i}`}
                            onPress={() => {
                                handleSelectLetter({ letter, index: i });
                            }}
                            disabled={disabled}
                            style={{ margin: 4 }}
                        >
                            <View
                                style={{
                                    width: 48,
                                    height: 48,
                                    backgroundColor: isDark ? '#3F3F46' : 'white', // zinc-700 : white
                                    borderRadius: 12,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderBottomWidth: 4,
                                    borderBottomColor: isDark ? '#18181B' : '#E4E4E7' // zinc-900 : zinc-200
                                }}
                            >
                                <Text style={{ color: isDark ? '#F4F4F5' : '#18181B', fontWeight: 'bold', fontSize: 20 }}>{letter}</Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Actions */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
                <TouchableOpacity
                    onPress={handleClear}
                    disabled={selectedLetters.length === 0}
                    style={{ padding: 12, backgroundColor: isDark ? '#27272A' : '#E4E4E7', borderRadius: 9999, opacity: 0.8 }}
                >
                    <Ionicons name="refresh" size={24} color={isDark ? '#A1A1AA' : '#666'} />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={selectedLetters.length === 0 || disabled}
                    style={{
                        paddingHorizontal: 32,
                        paddingVertical: 16,
                        borderRadius: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: selectedLetters.length > 0 ? '#4F46E5' : (isDark ? '#27272A' : '#D4D4D8')
                    }}
                >
                    <Text style={{ fontWeight: 'bold', fontSize: 18, color: selectedLetters.length > 0 ? 'white' : (isDark ? '#52525B' : '#71717A') }}>
                        Kontrol Et
                    </Text>
                    <Ionicons name="arrow-forward" size={20} color={selectedLetters.length > 0 ? 'white' : (isDark ? '#52525B' : '#999')} />
                </TouchableOpacity>
            </View>
        </View>
    );
}
