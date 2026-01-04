import { useOnboardingStore } from '@/store/onboarding-store';
import { useProgressStore } from '@/store/progress-store';
import { useQuizStore } from '@/store/quiz-store';
import { useWordStore } from '@/store/word-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DbViewerScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const wordStore = useWordStore();
    const onboardingStore = useOnboardingStore();

    const handleClearWords = () => {
        Alert.alert(
            "Kelimeleri Sil",
            "Tüm kelime veritabanı silinecek. Emin misiniz?",
            [
                { text: "İptal", style: "cancel" },
                { text: "Sil", style: "destructive", onPress: () => wordStore.clearWords() }
            ]
        );
    };

    const handleResetOnboarding = () => {
        Alert.alert(
            "Onboarding Sıfırla",
            "Tüm kullanıcı verileri silinecek. Emin misiniz?",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Sıfırla",
                    style: "destructive",
                    onPress: () => {
                        onboardingStore.reset();
                        router.replace('/onboarding/welcome');
                    }
                }
            ]
        );
    };

    return (
        <View className="flex-1 bg-gray-50 dark:bg-black">
            <StatusBar style="auto" />

            {/* Header */}
            <SafeAreaView edges={['top']} className="bg-white dark:bg-[#1C1C1E] z-10 shadow-sm">
                <View className="flex-row items-center justify-between px-4 py-3">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="p-2 -ml-2"
                    >
                        <ChevronLeft size={24} color={isDark ? '#FFF' : '#000'} />
                    </TouchableOpacity>
                    <Text className="text-lg font-bold text-black dark:text-white">DB Viewer</Text>
                    <View className="w-8" />
                </View>
            </SafeAreaView>

            <ScrollView className="flex-1 p-4" contentContainerStyle={{ paddingBottom: 40 }}>

                {/* Onboarding Store Section */}
                <View className="mb-6">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-sm font-bold text-gray-500 uppercase">Onboarding Store</Text>
                        <TouchableOpacity onPress={handleResetOnboarding} className="bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-full">
                            <Text className="text-xs text-red-600 dark:text-red-400 font-bold">Reset</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="bg-white dark:bg-[#1C1C1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                        <Text className="font-mono text-xs text-gray-800 dark:text-gray-300">
                            {JSON.stringify(onboardingStore, (key, value) => {
                                if (typeof value === 'function') return undefined; // Filter out functions
                                return value;
                            }, 2)}
                        </Text>
                    </View>
                </View>

                {/* Word Store Section */}
                <View className="mb-6">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-sm font-bold text-gray-500 uppercase">Word Store ({wordStore.words.length})</Text>
                        <TouchableOpacity onPress={handleClearWords} className="bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-full flex-row items-center gap-1">
                            <Trash2 size={12} color={isDark ? '#F87171' : '#DC2626'} />
                            <Text className="text-xs text-red-600 dark:text-red-400 font-bold">Clear Words</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="bg-white dark:bg-[#1C1C1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                        <Text className="font-mono text-xs text-gray-800 dark:text-gray-300">
                            {JSON.stringify(wordStore.words, null, 2)}
                        </Text>
                    </View>
                </View>

                {/* Progress Store Section */}
                <View className="mb-6">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-sm font-bold text-gray-500 uppercase">Progress Store</Text>
                        <TouchableOpacity onPress={() => useProgressStore.getState().resetProgress()} className="bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-full">
                            <Text className="text-xs text-red-600 dark:text-red-400 font-bold">Reset</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="bg-white dark:bg-[#1C1C1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                        <Text className="font-mono text-xs text-gray-800 dark:text-gray-300">
                            {JSON.stringify(useProgressStore.getState(), (key, value) => {
                                if (typeof value === 'function') return undefined;
                                return value;
                            }, 2)}
                        </Text>
                    </View>
                </View>

                {/* Quiz Store Section */}
                <View className="mb-6">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-sm font-bold text-gray-500 uppercase">Quiz Store</Text>
                        <TouchableOpacity onPress={() => useQuizStore.getState().clearQuiz()} className="bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-full">
                            <Text className="text-xs text-red-600 dark:text-red-400 font-bold">Clear Quiz</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="bg-white dark:bg-[#1C1C1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800">
                        <Text className="font-mono text-xs text-gray-800 dark:text-gray-300">
                            {JSON.stringify(useQuizStore.getState(), (key, value) => {
                                if (typeof value === 'function') return undefined;
                                return value;
                            }, 2)}
                        </Text>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
}
