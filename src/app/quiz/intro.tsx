import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { QuizService } from '../../services/quiz/QuizService';
import { useWordStore } from '../../store/word-store';

export default function QuizIntroScreen() {
    const router = useRouter();
    const wordCount = useWordStore(state => state.words.length);
    const [access, setAccess] = useState(QuizService.getAccessState());

    useEffect(() => {
        setAccess(QuizService.getAccessState());
    }, [wordCount]);

    const handleStart = () => {
        try {
            QuizService.startSession();
            router.replace('/quiz/session' as any);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <View className="flex-1">
            {/* Header */}
            <View className="px-6 py-4 flex-row justify-center items-center relative">
                <Text className="text-lg font-bold text-zinc-900 dark:text-white">Hızlı Quiz</Text>
            </View>

            <View className="flex-1 justify-center items-center px-8">
                {/* Icon/Illustration */}
                <View className="w-32 h-32 bg-indigo-100 dark:bg-indigo-900/30 rounded-full justify-center items-center mb-8">
                    <Ionicons name="school" size={64} color="#6366f1" />
                </View>

                {/* Title */}
                <Text className="text-3xl font-extrabold text-center text-zinc-900 dark:text-white mb-4">
                    {access.status === 'LOCKED' ? 'Öğrenmeye Devam!' : 'Pratik Yapmaya Hazır mısın?'}
                </Text>

                {/* Subtitle */}
                <Text className="text-lg text-center text-zinc-500 mb-10 leading-relaxed">
                    {access.status === 'LOCKED'
                        ? `Quiz'i açmak için en az 5 kelimen olmalı. Şu an ${wordCount} kelimen var.`
                        : `Bilgini ${access.type === 'mini' ? 'hızlı 5 soruluk' : 'tam 10 soruluk'} bir testle ölç.`}
                </Text>

                {/* Action Button */}
                {access.status === 'LOCKED' ? (
                    <TouchableOpacity
                        onPress={() => router.push('/')} // Assuming this goes to home/add
                        className="w-full bg-zinc-900 dark:bg-zinc-700 py-4 rounded-xl items-center shadow-lg"
                    >
                        <Text className="text-white text-lg font-bold">Daha Fazla Kelime Ekle</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        onPress={handleStart}
                        className="w-full bg-indigo-600 py-4 rounded-xl items-center shadow-lg shadow-indigo-200"
                    >
                        <Text className="text-white text-lg font-bold">{access.type === 'mini' ? 'Mini' : 'Tam'} Quiz'e Başla</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}
