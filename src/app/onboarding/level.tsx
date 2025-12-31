import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, BarChart2, Check, ChevronLeft, HelpCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const LEVELS = [
    { code: 'A1', label: 'Başlangıç', description: 'Kendimi tanıtabiliyorum, basit sorular sorabiliyorum.', sub: 'A1 \nA2' },
    { code: 'B1', label: 'Orta', description: 'Günlük konuşmaları anlayabiliyor ve sürdürebiliyorum.', sub: 'B1 \nB2' },
    { code: 'C1', label: 'İleri', description: 'Akıcı konuşabiliyor, karmaşık metinleri anlayabiliyorum.', sub: 'C1 \nC2' },
    { code: 'UNSURE', label: 'Emin Değilim', description: 'Seviyemi tam olarak bilmiyorum.', sub: '?' },
];

export default function LevelSelectionScreen() {
    const router = useRouter();
    const { setLevel } = useOnboardingStore();
    const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

    const handleLevelSelect = (code: string) => {
        setSelectedLevel(code);
    };

    const handleContinue = () => {
        if (!selectedLevel) return;
        // @ts-ignore - The store type accepts specific strings but TypeScript generic inference might be strict
        setLevel(selectedLevel);
        router.push('/onboarding/persona');
    };

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <View className="px-6 pt-12 pb-2 z-10">
                <View className="flex-row items-center justify-between mb-5">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-surface-dark border border-gray-200 dark:border-white/10 shadow-sm pr-[2px]"
                    >
                        <ChevronLeft size={24} color="white" />
                    </TouchableOpacity>
                </View>

                {/* Progress Bar - Step 2/4 (approx 50%) */}
                <View className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <View className="h-full bg-primary rounded-full w-[50%]" />
                </View>
            </View>

            {/* Main Content */}
            <Animated.View entering={FadeInDown.duration(600).springify()} className="flex-1 px-6 pt-6">

                {/* Title Section */}
                <View className="mb-8">
                    <View className="w-14 h-14 items-center justify-center rounded-2xl bg-white dark:bg-surface-dark shadow-sm mb-6 rotate-[-3deg]">
                        <BarChart2 size={32} color="#4F46E5" />
                    </View>
                    <Text className="text-text-light dark:text-white text-[32px] font-bold leading-[1.1] mb-3 font-display">
                        Seviyeniz nedir?
                    </Text>
                    <Text className="text-text-muted-light dark:text-text-muted-dark text-[17px] font-normal leading-relaxed">
                        İçerikleri size en uygun zorluk derecesine göre ayarlayacağız.
                    </Text>
                </View>

                {/* Level Options */}
                <View className="space-y-4">
                    {LEVELS.map((level) => {
                        const isSelected = selectedLevel === level.code;
                        return (
                            <TouchableOpacity
                                key={level.code}
                                onPress={() => handleLevelSelect(level.code)}
                                className={`w-full p-4 rounded-3xl border transition-all active:scale-[0.99] my-2 ${isSelected
                                    ? 'bg-primary/5 border-primary shadow-sm'
                                    : 'bg-white dark:bg-surface-dark border-transparent shadow-sm'
                                    }`}
                            >
                                <View className="flex-row items-center justify-between mb-1">
                                    <View className="flex-row items-center gap-3">
                                        <View className={`w-10 h-10 md:w-14 md:h-14 rounded-full items-center justify-center ${isSelected ? 'bg-primary' : 'bg-gray-100 dark:bg-white/10'}`}>
                                            {level.code === 'UNSURE' ? (
                                                <HelpCircle size={16} color={isSelected ? 'white' : '#9CA3AF'} />
                                            ) : (
                                                <Text className={`text-[12px] font-medium text-center ${isSelected ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                                                    {level.sub}
                                                </Text>
                                            )}
                                        </View>
                                        <Text className={`text-[18px] font-bold text-center ${isSelected ? 'text-primary' : 'text-text-light dark:text-white'}`}>
                                            {level.label}
                                        </Text>
                                    </View>
                                    {isSelected && (
                                        <View className="bg-primary/10 rounded-full p-1">
                                            <Check size={16} color="#4F46E5" strokeWidth={3} />
                                        </View>
                                    )}
                                </View>
                                <Text className={`text-[14px] leading-snug pl-[44px] ${isSelected ? 'text-primary/80' : 'text-gray-400'}`}>
                                    {level.description}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

            </Animated.View>

            {/* Footer Button */}
            <View className="px-6 pb-12 pt-4">
                <TouchableOpacity
                    onPress={handleContinue}
                    disabled={!selectedLevel}
                    className={`w-full h-[60px] rounded-[24px] flex-row items-center justify-center shadow-lg transition-all ${selectedLevel
                        ? 'bg-primary active:scale-[0.98] shadow-primary/30'
                        : 'bg-gray-200 dark:bg-gray-800 opacity-70'
                        }`}
                >
                    <Text className={`text-[17px] font-bold mr-2 font-display ${selectedLevel ? 'text-white' : 'text-gray-400'}`}>
                        Devam et
                    </Text>
                    {selectedLevel && <ArrowRight size={20} color="white" strokeWidth={2.5} />}
                </TouchableOpacity>
            </View>

        </View>
    );
}
