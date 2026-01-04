import { fetchStarterDeck } from '@/services/gemini';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useWordStore } from '@/store/word-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

export default function SuccessScreen() {
    const router = useRouter();
    const { name, level, interests, nativeLanguage, targetLanguage, completeOnboarding } = useOnboardingStore();
    const { addWords } = useWordStore();

    const [loading, setLoading] = useState(true);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let mounted = true;

        const initDeck = async () => {
            try {
                // Minimum wait for animation effect
                const minWait = new Promise(resolve => setTimeout(resolve, 2000));

                const deckPromise = fetchStarterDeck(
                    nativeLanguage || 'tr',
                    targetLanguage || 'en',
                    level,
                    interests
                );

                const [_, words] = await Promise.all([minWait, deckPromise]);

                if (mounted && words.length > 0) {
                    addWords(words);
                    setReady(true);
                }
            } catch (e) {
                // Should technically be caught by circuit breaker, but just in case
                console.error("Critical Failure in Success Screen", e);
                // Even if it fails completely, allow proceed (store might be empty but app wont crash)
                setReady(true);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        initDeck();

        return () => { mounted = false; };
    }, []);

    const handleStart = () => {
        completeOnboarding();
        router.replace('/quiz/intro');
    };

    return (
        <View className="flex-1 bg-slate-950 relative overflow-hidden">
            <StatusBar style="light" />

            {/* Background Decorations */}
            <View className="absolute top-[-100] left-[-100] w-[300] h-[300] bg-blue-500/10 rounded-full blur-3xl" />
            <View className="absolute bottom-[-50] right-[-50] w-[200] h-[200] bg-indigo-500/10 rounded-full blur-3xl" />

            <View className="flex-1 px-8 justify-center items-center">

                {/* Icon Animation */}
                <Animated.View
                    entering={ZoomIn.duration(800).springify()}
                    className="w-24 h-24 bg-white rounded-3xl items-center justify-center shadow-2xl shadow-black/20 mb-8 rotate-3"
                >
                    <Sparkles size={48} color="#4F46E5" fill="#4F46E5" />
                </Animated.View>

                {/* Text Content */}
                <Animated.View entering={FadeInDown.delay(300).duration(800)}>
                    <Text className="text-white text-4xl font-display font-bold text-center mb-4 leading-tight">
                        Kişisel Planın{'\n'}Hazır!
                    </Text>
                    <Text className="text-white/80 text-lg text-center leading-relaxed mb-8">
                        {interests.length > 0 ? interests.slice(0, 2).join(', ') + ' ve diğer' : ''} ilgi alanlarına göre senin için özel bir başlangıç seti hazırladık.
                    </Text>
                </Animated.View>

                {/* Progress/Status List */}
                <Animated.View entering={FadeInDown.delay(600).duration(800)} className="w-full max-w-[280px] bg-white/10 p-5 rounded-2xl mb-12">
                    <View className="flex-row items-center mb-3">
                        <CheckCircle2 size={20} color="#4ADE80" />
                        <Text className="text-white ml-3 font-medium">Seviye Analizi</Text>
                    </View>
                    <View className="flex-row items-center mb-3">
                        <CheckCircle2 size={20} color="#4ADE80" />
                        <Text className="text-white ml-3 font-medium">İlgi Alanları</Text>
                    </View>
                    <View className="flex-row items-center">
                        {loading ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <CheckCircle2 size={20} color="#4ADE80" />
                        )}
                        <Text className="text-white ml-3 font-medium">
                            {loading ? 'Kelime Seti Oluşturuluyor...' : '10 Kelimelik Set Hazır'}
                        </Text>
                    </View>
                </Animated.View>

            </View>

            {/* Bottom Action */}
            <Animated.View entering={FadeIn.delay(1000)} className="absolute bottom-12 w-full px-6">
                <TouchableOpacity
                    onPress={handleStart}
                    disabled={!ready}
                    className={`w-full h-[64px] rounded-full flex-row items-center justify-center shadow-lg shadow-black/25 ${ready ? 'bg-white' : 'bg-white/50'
                        }`}
                >
                    {!ready ? (
                        <ActivityIndicator color="#4F46E5" className="mr-2" />
                    ) : (
                        <Text className="text-primary text-lg font-bold mr-2">
                            Hemen Başla
                        </Text>
                    )}
                    {ready && <ArrowRight size={24} color="#4F46E5" strokeWidth={2.5} />}
                </TouchableOpacity>
            </Animated.View>

            {/* Skip Option */}
            <Animated.View entering={FadeIn.delay(1200)} className="absolute bottom-4 w-full items-center">
                <TouchableOpacity
                    disabled={!ready}
                    onPress={() => {
                        completeOnboarding();
                        router.replace('/(tabs)');
                    }}
                    className="py-2 px-4"
                >
                    <Text className={`text-white/40 text-sm font-medium ${!ready && 'opacity-0'}`}>
                        Şimdilik Geç
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}
