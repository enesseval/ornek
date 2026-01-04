import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useColorScheme } from 'nativewind';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Question } from '../../types/quiz';

interface ListeningProps {
    question: Question;
    onAnswer: (answer: string) => void;
    disabled: boolean;
    correctAnswer?: string;
    selectedOption: string | null;
}

export const ListeningQuestion = ({ question, onAnswer, disabled, correctAnswer, selectedOption }: ListeningProps) => {
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';
    const [isPlaying, setIsPlaying] = useState(false);

    // Pulse animation for the audio button
    const scale = useSharedValue(1);

    const playAudio = async () => {
        if (isPlaying) return;

        setIsPlaying(true);
        // Animate button
        scale.value = withRepeat(
            withSequence(
                withTiming(1.2, { duration: 500 }),
                withTiming(1, { duration: 500 })
            ),
            -1, // Infinite loop while playing
            true // Reverse
        );

        try {
            console.log('Playing audio for:', question.correctAnswer);
            // "Word" is the target word to be spoken
            // The questionText contains the word to speak
            await Speech.speak(question.correctAnswer, {
                language: 'en-US', // Assuming English target for now
                rate: 0.9,
                onDone: () => {
                    console.log('Speech done');
                    setIsPlaying(false);
                    scale.value = withTiming(1);
                },
                onError: (e) => {
                    console.error('Speech error:', e);
                    setIsPlaying(false);
                    scale.value = withTiming(1);
                }
            });
        } catch (error) {
            console.error(error);
            setIsPlaying(false);
            scale.value = withTiming(1);
        }
    };

    // Auto-play on mount
    useEffect(() => {
        playAudio();
        // Cleanup speech on unmount
        return () => {
            Speech.stop();
        };
    }, []);

    const animatedVerifyStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: scale.value }],
            shadowOpacity: withTiming(isPlaying ? 0.5 : 0.2),
            shadowRadius: withTiming(isPlaying ? 20 : 10),
        };
    });

    return (
        <View className="flex-1 w-full items-center justify-between">
            {/* HER ATTEMPT TO CENTER: HERO SECTION */}
            <View className="flex-1 w-full items-center justify-center">

                <Animated.View style={[{
                    shadowColor: '#3B82F6',
                    shadowOffset: { width: 0, height: 0 },
                }, animatedVerifyStyle]}>
                    <TouchableOpacity
                        onPress={playAudio}
                        activeOpacity={0.8}
                        className="w-32 h-32 bg-blue-500 rounded-3xl items-center justify-center"
                    >
                        <Ionicons name="volume-high" size={64} color="white" />
                    </TouchableOpacity>
                </Animated.View>

                <View className="mt-10 space-y-2 items-center">
                    <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 text-center">
                        Listen & Select
                    </Text>
                    <Text className="text-zinc-500 dark:text-zinc-400 font-medium">
                        Tap the word that matches the audio
                    </Text>
                </View>
            </View>

            {/* OPTIONS GRID */}
            <View className="w-full h-[45%]">
                <View className="flex-row flex-wrap justify-between gap-y-4">
                    {question.options.map((option, index) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = correctAnswer === option;
                        const showCorrect = correctAnswer && isCorrect; // Highlight correct answer if done
                        const showWrong = isSelected && correctAnswer && !isCorrect;

                        let bgClass = isDark ? 'bg-zinc-800' : 'bg-white';
                        let borderClass = isDark ? 'border-zinc-700' : 'border-zinc-200';
                        let textClass = isDark ? 'text-zinc-100' : 'text-zinc-800';

                        if (showCorrect) {
                            bgClass = isDark ? 'bg-green-900/30' : 'bg-green-100';
                            borderClass = 'border-green-500';
                            textClass = 'text-green-600 dark:text-green-400';
                        } else if (showWrong) {
                            bgClass = isDark ? 'bg-red-900/30' : 'bg-red-100';
                            borderClass = 'border-red-500';
                            textClass = 'text-red-500';
                        } else if (isSelected) {
                            bgClass = isDark ? 'bg-blue-900/30' : 'bg-blue-100';
                            borderClass = 'border-blue-500';
                            textClass = 'text-blue-500';
                        }

                        return (
                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.7}
                                onPress={() => !disabled && onAnswer(option)}
                                className={`w-[48%] h-32 rounded-2xl items-center justify-center border-2 shadow-sm ${bgClass} ${borderClass}`}
                                disabled={disabled}
                            >
                                <Text className={`text-xl font-bold text-center p-2 ${textClass}`}>
                                    {option}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
        </View>
    );
};
