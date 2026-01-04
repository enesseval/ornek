import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useQuizStore } from '../../store/quiz-store';

export default function QuizResultScreen() {
    const router = useRouter();
    const lastResult = useQuizStore(state => state.lastResult);

    useEffect(() => {
        // Success haptic on mount
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, []);

    if (!lastResult) {
        // Fallback or loading? Should not happen if navigated after complete.
        // If user refreshed app, maybe redirect home.
        return (
            <View className="flex-1 justify-center items-center">
                <Text>Loading...</Text>
            </View>
        );
    }

    const { xpEarned, correctCount, totalQuestions } = lastResult;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    return (
        <View className="flex-1">
            <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingBottom: 50 }}>

                {/* Spacer */}
                <View className="h-10" />

                {/* Main Score Card */}
                <View className="items-center mb-12">
                    <View className="w-40 h-40 bg-indigo-100 dark:bg-indigo-900/30 rounded-full justify-center items-center mb-6 border-4 border-indigo-200 dark:border-indigo-800">
                        <Text className="text-5xl font-extrabold text-indigo-600 dark:text-indigo-300">
                            {percentage}%
                        </Text>
                    </View>
                    <Text className="text-3xl font-bold text-zinc-900 dark:text-white text-center mb-2">
                        {percentage >= 80 ? "Mükemmel!" : percentage >= 50 ? "Güzel Pratik!" : "Devam Et!"}
                    </Text>
                    <Text className="text-zinc-500 text-center text-lg">
                        <Text className="text-indigo-500 font-bold">+{xpEarned} XP</Text> kazandın
                    </Text>
                </View>

                {/* Stats Grid */}
                <View className="flex-row justify-between mb-8">
                    <View className="flex-1 bg-zinc-50 dark:bg-zinc-900 p-4 rounded-2xl mr-2 items-center">
                        <Text className="text-zinc-400 font-bold mb-1">DOĞRULUK</Text>
                        <Text className="text-2xl font-bold text-zinc-800 dark:text-white">{percentage}%</Text>
                    </View>
                    <View className="flex-1 bg-zinc-50 dark:bg-zinc-900 p-4 rounded-2xl ml-2 items-center">
                        <Text className="text-zinc-400 font-bold mb-1">SERİ</Text>
                        <Text className="text-2xl font-bold text-zinc-800 dark:text-white">Aktif</Text>
                    </View>
                </View>

                {/* Actions */}
                <View className="gap-4">
                    <TouchableOpacity
                        onPress={() => router.replace('/quiz/intro' as any)}
                        className="w-full bg-indigo-600 py-4 rounded-xl items-center shadow-lg shadow-indigo-200"
                    >
                        <Text className="text-white text-lg font-bold">Tekrar Oyna</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.replace('/(tabs)')}
                        className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 py-4 rounded-xl items-center"
                    >
                        <Text className="text-zinc-900 dark:text-white text-lg font-bold">Ana Sayfaya Dön</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </View>
    );
}
