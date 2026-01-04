import { Stack, useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import React from 'react';
import { Dimensions, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useQuizStore } from '../../store/quiz-store';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function QuizLayout() {
    const router = useRouter();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Gesture for Bottom Sheet
    const translateY = useSharedValue(0);
    const context = useSharedValue({ y: 0 });

    const handleDismiss = () => {
        // If active session, maybe warn? 
        // For now, let's just go back to home, effectively canceling.
        // Or triggering the store's endQuiz if needed.
        const isActive = useQuizStore.getState().activeQuiz?.status === 'active';
        if (isActive) {
            useQuizStore.getState().endQuiz('aborted');
        }

        // Navigate all the way back to root or dismiss
        // router.dismissAll() is not always available or behaves differently.
        // router.replace('/') is safe to go home.
        // Or simple router.back() if it's the root of the modal stack.
        // Since 'quiz' is the root of this modal stack, router.back() should dismiss the modal.
        router.back();
    };

    const gesture = Gesture.Pan()
        .onStart(() => {
            context.value = { y: translateY.value };
        })
        .onUpdate((event) => {
            if (event.translationY > 0) {
                translateY.value = event.translationY + context.value.y;
            }
        })
        .onEnd((event) => {
            if (event.translationY > 100 || event.velocityY > 500) {
                runOnJS(handleDismiss)();
            } else {
                translateY.value = withSpring(0, { damping: 50 });
            }
        });

    const bottomSheetStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
        };
    });

    const styles = StyleSheet.create({
        container: {
            width: '100%',
            height: '92%', // Match add-modal style
            backgroundColor: isDark ? '#101622' : '#F6F6F8',
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
            overflow: 'hidden',
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 16,
        },
        handle: {
            width: 48,
            height: 6,
            borderRadius: 3,
            backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : '#E5E7EB',
        }
    });

    return (
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <TouchableWithoutFeedback onPress={handleDismiss}>
                <View style={{ flex: 1 }} />
            </TouchableWithoutFeedback>

            <GestureDetector gesture={gesture}>
                <Animated.View style={[styles.container, bottomSheetStyle]}>
                    {/* Drag Handle */}
                    <View style={styles.header}>
                        <View style={styles.handle} />
                    </View>

                    {/* Content */}
                    <View style={{ flex: 1 }}>
                        <Stack screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: 'transparent' } // Let container bg show through
                        }}>
                            <Stack.Screen name="intro" />
                            <Stack.Screen name="session" />
                            <Stack.Screen name="result" />
                        </Stack>
                    </View>
                </Animated.View>
            </GestureDetector>
        </View>
    );
}
