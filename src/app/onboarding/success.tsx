import { useOnboardingStore } from '@/store/onboarding-store';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CheckCircle2 } from 'lucide-react-native';
import { useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export default function SuccessScreen() {
    const router = useRouter();
    const { completeOnboarding, name } = useOnboardingStore();

    useEffect(() => {
        completeOnboarding();
    }, []);

    const handleContinue = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.replace('/(tabs)');
    };

    return (
        <View className="flex-1 bg-background-light dark:bg-black items-center justify-center p-6">
            <StatusBar style="light" />

            <View className="w-32 h-32 bg-primary/10 rounded-full items-center justify-center mb-8">
                <CheckCircle2 size={64} color="#4F46E5" />
            </View>

            <Text className="text-3xl font-bold text-text-primary dark:text-white mb-4 text-center">
                Profilin Hazır!
            </Text>

            <Text className="text-lg text-gray-500 dark:text-gray-400 text-center mb-12">
                Hikayeni seçmeye başlamak için hazırsın, {name}.
            </Text>

            <TouchableOpacity
                onPress={handleContinue}
                className="w-full bg-primary py-4 rounded-2xl items-center shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform"
            >
                <Text className="text-white font-bold text-lg">Keşfetmeye Başla</Text>
            </TouchableOpacity>
        </View>
    );
}

