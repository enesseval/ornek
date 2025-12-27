import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { GraduationCap } from 'lucide-react-native';
import { useEffect } from 'react';
import { Text, useColorScheme, View } from 'react-native';
import Animated, { Easing, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

export default function WelcomeScreen() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Animations
    const scale = useSharedValue(1);
    const floatY = useSharedValue(0);

    useEffect(() => {
        // Pulse animation for the icon
        scale.value = withRepeat(
            withSequence(
                withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );

        // Float animation for the card
        floatY.value = withRepeat(
            withSequence(
                withTiming(-10, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
                withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, []);

    const router = useRouter();

    useEffect(() => {
        // Navigate to onboarding after 3 seconds
        const timer = setTimeout(() => {
            router.push('/onboarding/welcome');
        }, 3500);

        return () => clearTimeout(timer);
    }, []);

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }]
    }));

    const pulsingIconStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: 0.9
    }));

    // Loading bar animation
    const progress = useSharedValue(-100);
    useEffect(() => {
        progress.value = withRepeat(
            withTiming(100, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
            -1,
            false // no reverse, just loop
        );
    }, []);

    const loadingBarStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: progress.value }]
    }));

    return (
        <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark overflow-hidden">
            {/* Background Glows */}
            <View className="absolute top-[-10%] left-[-20%] w-[120%] h-[120%] opacity-40">
                <LinearGradient
                    colors={isDark ? ['#1e1b4b', 'transparent'] : ['#e0e7ff', 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ flex: 1 }}
                />
            </View>
            <View className="absolute bottom-[-10%] right-[-20%] w-[120%] h-[120%] opacity-40">
                <LinearGradient
                    colors={isDark ? ['#312e81', 'transparent'] : ['#f3e8ff', 'transparent']}
                    start={{ x: 1, y: 1 }}
                    end={{ x: 0, y: 0 }}
                    style={{ flex: 1 }}
                />
            </View>

            {/* Main Content */}
            <Animated.View entering={FadeInUp.duration(1200)} className="z-10 flex flex-col items-center justify-center gap-12 w-full max-w-md px-6">

                {/* Floating Card */}
                <Animated.View style={[animatedCardStyle]} className="relative items-center justify-center">
                    {/* Glow behind card */}
                    <View className="absolute inset-0 bg-primary/20 dark:bg-primary/30 rounded-full w-32 h-32 opacity-50" />

                    {/* Card Container */}
                    <View className="relative flex items-center justify-center w-[120px] h-[120px] bg-white dark:bg-surface-dark rounded-[32px] shadow-xl dark:shadow-none border border-black/5 dark:border-white/10 overflow-hidden">
                        <LinearGradient
                            colors={isDark ? ['rgba(255,255,255,0.05)', 'transparent'] : ['rgba(79, 70, 229, 0.05)', 'transparent']}
                            className="absolute inset-0"
                        />

                        {/* Icon */}
                        <Animated.View style={pulsingIconStyle}>
                            <GraduationCap
                                size={56}
                                color={isDark ? '#e0e7ff' : '#312e81'}
                                strokeWidth={1.5}
                            />
                        </Animated.View>
                    </View>
                </Animated.View>

                {/* Text Section */}
                <View className="items-center gap-4">
                    <Text className="text-slate-900 dark:text-white text-4xl font-bold tracking-tight font-display text-center">
                        VocabAI
                    </Text>
                    <Text className="text-slate-500 dark:text-slate-400 text-[17px] font-normal leading-relaxed text-center max-w-[260px] tracking-wide font-display">
                        Kelime dağarcığınızı{"\n"}akıllı tasarımla geliştirin.
                    </Text>
                </View>

            </Animated.View>

            {/* Footer / Loading */}
            <Animated.View entering={FadeInUp.delay(200).duration(1200)} className="absolute bottom-16 flex flex-col items-center gap-8 w-full px-12">
                <View className="h-[2px] w-24 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    <Animated.View
                        className="absolute h-full bg-slate-800 dark:bg-slate-200 w-1/3 rounded-full"
                        style={loadingBarStyle}
                    />
                </View>
                <Text className="text-[11px] text-slate-400 dark:text-slate-600 font-medium tracking-widest uppercase opacity-80 font-display">
                    Design Intelligence
                </Text>
            </Animated.View>

        </View>
    );
}
