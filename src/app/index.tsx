import { useOnboardingStore } from '@/store/onboarding-store';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, Text, useColorScheme, View } from 'react-native';
import Animated, { Easing, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

export default function WelcomeScreen() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Animations
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    useEffect(() => {
        // Pulse animation for the logo
        scale.value = withRepeat(
            withSequence(
                withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, []);

    const router = useRouter();
    const { isOnboardingCompleted } = useOnboardingStore();

    useEffect(() => {
        // Navigate to onboarding or tabs after 3 seconds
        const timer = setTimeout(() => {
            if (isOnboardingCompleted) {
                router.replace('/(tabs)');
            } else {
                router.replace('/onboarding/welcome');
            }
        }, 3000);

        return () => clearTimeout(timer);
    }, [isOnboardingCompleted]);

    const animatedLogoStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value
    }));

    return (
        <View className="flex-1 items-center justify-center bg-white dark:bg-[#101622] overflow-hidden">
            {/* Soft Background Gradient */}
            <View className="absolute top-0 left-0 w-full h-full opacity-30">
                <LinearGradient
                    colors={isDark ? ['#1e1b4b', '#000000'] : ['#e0e7ff', '#ffffff']}
                    style={{ flex: 1 }}
                />
            </View>

            {/* Main Content */}
            <View className="z-10 flex flex-col items-center justify-center gap-8 w-full px-6">

                {/* Logo Container */}
                <Animated.View style={[animatedLogoStyle]} className="relative items-center justify-center">
                    {/* Glow behind logo */}
                    <View className="absolute inset-0 bg-primary/20 dark:bg-primary/30 rounded-full w-40 h-40 blur-2xl opacity-40" />

                    <Image
                        source={require('../../assets/icon.png')}
                        style={{ width: 140, height: 140, borderRadius: 32 }}
                        resizeMode="contain"
                    />
                </Animated.View>

                {/* Text Section */}
                <Animated.View entering={FadeInUp.delay(300).duration(800)} className="items-center gap-3">
                    <Text className="text-slate-900 dark:text-white text-4xl font-extrabold tracking-tight font-display text-center">
                        VocabAI
                    </Text>
                    <Text className="text-slate-500 dark:text-gray-400 text-[16px] font-medium leading-relaxed text-center max-w-[280px] tracking-wide font-display">
                        "Kelime hazineni yapay zeka ile keşfet."
                    </Text>
                </Animated.View>

            </View>

            {/* Footer / Loading Indicator */}
            <Animated.View entering={FadeInUp.delay(600).duration(1000)} className="absolute bottom-16 flex flex-col items-center gap-4">
                <View className="flex-row gap-1.5">
                    <View className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" />
                    <View className="w-2 h-2 rounded-full bg-primary/70 animate-pulse delay-75" />
                    <View className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
                </View>
                <Text className="text-[10px] text-gray-400 dark:text-gray-600 font-semibold tracking-[2px] uppercase opacity-60">
                    AI Powered Learning
                </Text>
            </Animated.View>

        </View>
    );
}
