import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, Text, useColorScheme, View } from 'react-native';
import Animated, { Easing, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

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
    const { isOnboardingCompleted, _hasHydrated } = useOnboardingStore();

    useEffect(() => {
        if (!_hasHydrated) return; // Wait for storage to load

        // Navigate to onboarding or tabs after 3 seconds
        const timer = setTimeout(() => {
            if (isOnboardingCompleted) {
                router.replace('/(tabs)');
            } else {
                router.replace('/onboarding/welcome');
            }
        }, 3000);

        return () => clearTimeout(timer);
    }, [isOnboardingCompleted, _hasHydrated]);

    const animatedLogoStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value
    }));

    return (
        <View className="flex-1 items-center justify-center bg-white dark:bg-[#000000] overflow-hidden border ">

            {/* Main Content */}
            <View className="z-10 flex flex-col items-center justify-center gap-8 w-full px-6 -mt-40">

                {/* Logo Container */}
                <Animated.View style={[animatedLogoStyle]} className="relative items-center justify-center">
                    <Image
                        source={require('../../assets/no-bg-logo.png')}
                        style={{ width: 260, height: 260 }}
                        resizeMode="contain"
                    />
                </Animated.View>

                {/* Text Section */}
                <Animated.View entering={FadeInUp.delay(300).duration(800)} className="items-center gap-3">
                    <Text className="text-slate-900 dark:text-white text-4xl font-semibold tracking-wider font-display text-center">
                        Vocab
                        <Text className="text-primary font-bold tracking-widest">AI</Text>
                    </Text>
                    <Text className="text-slate-500 dark:text-gray-400 text-[16px] font-medium leading-relaxed text-center max-w-[280px] tracking-wide font-display">
                        "Kelime hazineni yapay zeka ile keşfet."
                    </Text>
                </Animated.View>

            </View>

            {/* Footer / Loading Indicator */}
            <Animated.View entering={FadeInUp.delay(600).duration(1000)} className="absolute bottom-16 flex flex-col items-center gap-4">
                <LoadingDots />
                <Text className="text-[10px] text-gray-400 dark:text-gray-300 font-semibold tracking-[2px] uppercase opacity-60">
                    AI Powered Learning
                </Text>
            </Animated.View>

        </View>
    );
}

function LoadingDots() {
    const Dot = ({ delay }: { delay: number }) => {
        const opacity = useSharedValue(0.3);

        useEffect(() => {
            opacity.value = withDelay(
                delay,
                withRepeat(
                    withSequence(
                        withTiming(1, { duration: 500 }), // Light up
                        withTiming(4, { duration: 500 }), // Fade out
                        withTiming(0.2, { duration: 500 })  // Idle wait
                    ),
                    -1,
                    false // Do not reverse, just loop the sequence
                )
            );
        }, []);

        const animatedStyle = useAnimatedStyle(() => ({
            opacity: opacity.value,
        }));

        return (
            <Animated.View
                style={[animatedStyle]}
                className="w-2.5 h-2.5 rounded-full bg-[#CFA0C6]"
            />
        );
    };

    return (
        <View className="flex-row gap-2 h-8 items-center">
            <Dot delay={0} />
            <Dot delay={250} />
            <Dot delay={500} />
        </View>
    );
}
