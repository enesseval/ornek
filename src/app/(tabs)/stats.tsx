import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Flame, School, TrendingUp } from 'lucide-react-native';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StatsScreen() {
    const router = useRouter();
    const { name, gender, profileImage } = useOnboardingStore();

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <SafeAreaView edges={['top']} className="px-6 pb-2 bg-background-light/95 dark:bg-background-dark/95 z-50">
                <View className="flex-row items-center justify-between py-2">
                    <View>
                        <Text className="text-[28px] font-bold text-text-light dark:text-white tracking-tight">İstatistikler</Text>
                        <View className="bg-primary/10 px-2 py-0.5 rounded-full self-start mt-1">
                            <Text className="text-[12px] font-bold text-primary">Hafta 12</Text>
                        </View>
                    </View>

                    {/* Profile Icon */}
                    <TouchableOpacity
                        onPress={() => router.push('/(tabs)/profile')}
                        className="h-11 w-11 rounded-full overflow-hidden border-2 border-white dark:border-[#1C1C1E] shadow-sm self-start"
                    >
                        <Image
                            source={
                                profileImage
                                    ? { uri: profileImage }
                                    : gender === 'female'
                                        ? require('../../../assets/girl.png')
                                        : gender === 'male'
                                            ? require('../../../assets/boy.png')
                                            : require('../../../assets/boy.png')
                            }
                            className="w-full h-full"
                        />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView className="flex-1 p-6" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                {/* Hero Streak Card */}
                <View className="relative overflow-hidden rounded-[24px] bg-white dark:bg-[#1C1C1E] p-6 shadow-sm mb-4">
                    <View className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-orange-500/10 blur-3xl" />
                    <View className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-primary/10 blur-3xl" />

                    <View className="flex-row justify-between items-center z-10">
                        <View>
                            <View className="flex-row items-center gap-1 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded-full self-start mb-2">
                                <Flame size={12} color="#EA580C" fill="#EA580C" />
                                <Text className="text-[10px] font-bold text-orange-600 dark:text-orange-400">ALEV ALDI</Text>
                            </View>
                            <Text className="text-[42px] font-bold text-text-light dark:text-white tracking-tighter">12 Gün</Text>
                            <Text className="text-[14px] text-gray-500 dark:text-gray-400 max-w-[150px] leading-relaxed">
                                Harika gidiyorsun! Öğrenme hızın %80 artışta.
                            </Text>
                        </View>

                        {/* Circular Progress Placeholder */}
                        <View className="w-24 h-24 items-center justify-center relative">
                            <View className="absolute w-full h-full rounded-full border-[8px] border-gray-100 dark:border-white/5" />
                            <View className="absolute w-full h-full rounded-full border-[8px] border-orange-500 border-l-transparent border-b-transparent rotate-45" />
                            <Flame size={32} color="#EA580C" fill="#EA580C" />
                        </View>
                    </View>
                </View>

                {/* Stats Grid */}
                <View className="flex-row gap-4 mb-4">
                    <View className="flex-1 bg-white dark:bg-[#1C1C1E] p-5 rounded-[24px] shadow-sm justify-between gap-4">
                        <View className="w-10 h-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
                            <School size={20} color="#2563EB" />
                        </View>
                        <View>
                            <Text className="text-[32px] font-light text-text-light dark:text-white">142</Text>
                            <Text className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Öğrenilen</Text>
                        </View>
                    </View>

                    <View className="flex-1 bg-white dark:bg-[#1C1C1E] p-5 rounded-[24px] shadow-sm justify-between gap-4">
                        <View className="w-10 h-10 items-center justify-center rounded-xl bg-green-50 dark:bg-green-900/20">
                            <TrendingUp size={20} color="#16A34A" />
                        </View>
                        <View>
                            <Text className="text-[32px] font-light text-text-light dark:text-white">94%</Text>
                            <Text className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Hatırlama</Text>
                        </View>
                    </View>
                </View>

                {/* AI Insight */}
                <View className="relative overflow-hidden rounded-[24px] bg-primary p-5 shadow-lg shadow-primary/30">
                    <View className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
                    <View className="flex-row gap-3 relative z-10">
                        <View className="mt-1">
                            <Text className="text-[20px]">✨</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1">AI İçgörüsü</Text>
                            <Text className="text-[14px] font-medium text-white leading-relaxed">
                                Sabahları %20 daha hızlı öğreniyorsun. Bir sonraki çalışmanı 09:00'a planlamayı dene!
                            </Text>
                        </View>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
}
