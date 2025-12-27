import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

export default function OnboardingWelcomeScreen() {
    const router = useRouter();

    // Floaty animation for the card
    const floatY = useSharedValue(0);
    useEffect(() => {
        floatY.value = withRepeat(
            withSequence(
                withTiming(-10, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
                withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, []);

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }]
    }));

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark items-center justify-between overflow-hidden relative">
            <StatusBar style="auto" />

            {/* Ambient Background Glows */}
            <View className="absolute top-[-20%] left-[-10%] w-[70%] h-[60%] rounded-full bg-blue-400/20 blur-[120px] pointer-events-none opacity-50 dark:opacity-20" />
            <View className="absolute top-[10%] right-[-20%] w-[60%] h-[60%] rounded-full bg-primary/20 blur-[120px] pointer-events-none opacity-50 dark:opacity-15" />
            <View className="absolute bottom-[-10%] left-[20%] w-[50%] h-[50%] rounded-full bg-pink-400/15 blur-[100px] pointer-events-none opacity-50 dark:opacity-20" />

            {/* Main Content Area */}
            <View className="flex-1 w-full max-w-md px-8 pt-12 z-10 items-center justify-center">

                {/* Hero Image Card */}
                <Animated.View
                    entering={FadeInDown.duration(1000).springify()}
                    style={[animatedCardStyle]}
                    className="w-full aspect-[4/5] max-h-[420px] relative mb-10 shadow-2xl rounded-[2.5rem] bg-surface-light dark:bg-surface-dark border border-white/60 dark:border-white/10 overflow-hidden"
                >
                    <Image
                        source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDNjmCXikXZEhsV92i006HRdM5_uSSnktXR7O1yabCuYaHUZec-oBKyTa-30-suXWOb5j-3kzhSVw0151ZdJEn2uO7WAlX3mrSePXkBPHSzb472rBfXgz9RuJOdnvszTrr_JjexYhQOQ9q0fY9Z59R-X3dREjrtGJ84QDmGbMq8eLcefziW1xMXpGuZTdTEkYSbsMg6JmbIZzRHkf-_TZG0l3no85ajImVx3kP6mc1l8kbWjND3z7CmcalHNO-8L07-4_MzQ-fwflmH" }}
                        className="absolute inset-0 w-full h-full"
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.4)']}
                        className="absolute inset-0"
                    />
                </Animated.View>

                {/* Text Content */}
                <Animated.View entering={FadeInUp.delay(300).duration(800)} className="items-center text-center space-y-4 max-w-[340px]">
                    <Text className="text-[#1D1D1F] dark:text-white text-[34px] font-bold leading-[1.1] tracking-tight text-center font-display">
                        Daha akıllıca öğrenin.{"\n"}
                        <Text className="text-primary dark:text-indigo-400">Doğal bir şekilde pratik yapın.</Text>
                    </Text>
                    <Text className="text-text-muted-light dark:text-text-muted-dark text-[17px] font-normal leading-relaxed tracking-tight text-center">
                        Yapay zeka destekli. Kelime hazinenizi zahmetsizce genişletmek için kişiselleştirilmiş bir yolculuk deneyimleyin.
                    </Text>
                </Animated.View>

            </View>

            {/* Bottom Actions */}
            <Animated.View entering={FadeInUp.delay(600).duration(800)} className="w-full max-w-md px-8 pb-12 z-10 gap-6 items-center">

                {/* Progress Indicator */}
                <View className="w-24 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden relative mb-2">
                    <View className="absolute top-0 left-0 h-full w-[15%] bg-primary dark:bg-white rounded-full" />
                </View>

                {/* Get Started Button */}
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => router.push('/onboarding/language-selection')}
                    className="w-full h-[60px] bg-primary rounded-full items-center justify-center shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform"
                >
                    <Text className="text-white text-[17px] font-semibold tracking-tight font-display">
                        Başlayın
                    </Text>
                </TouchableOpacity>



            </Animated.View>
        </View>
    );
}
