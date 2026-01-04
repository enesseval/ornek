import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import { Volume2 } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useWordStore } from '../../store/word-store';
import { getLanguageCode } from '../../utils/language';

export default function WordDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    const { words } = useWordStore();
    const word = words.find(w => w.id === id);

    // Gesture for Bottom Sheet
    const translateY = useSharedValue(0);
    const context = useSharedValue({ y: 0 });

    const gesture = Gesture.Pan()
        .onStart(() => {
            context.value = { y: translateY.value };
        })
        .onUpdate((event) => {
            // Only allow dragging down
            if (event.translationY > 0) {
                translateY.value = event.translationY + context.value.y;
            }
        })
        .onEnd((event) => {
            if (event.translationY > 100 || event.velocityY > 500) {
                runOnJS(router.back)();
            } else {
                translateY.value = withSpring(0, { damping: 50 });
            }
        });

    const bottomSheetStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
        };
    });

    if (!word) {
        return (
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <TouchableWithoutFeedback onPress={router.back}>
                    <View style={{ flex: 1 }} />
                </TouchableWithoutFeedback>
                <View className="h-1/3 bg-[#F6F6F8] dark:bg-[#101622] rounded-t-[40px] items-center justify-center">
                    <Text className="text-gray-500">Kelime bulunamadı.</Text>
                    <TouchableOpacity onPress={() => router.back()} className="mt-4 p-2 bg-primary rounded-lg">
                        <Text className="text-white font-bold px-4">Kapat</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const styles = StyleSheet.create({
        container: {
            width: '100%',
            height: '92%',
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
            position: 'relative',
        },
        closeButton: {
            position: 'absolute',
            right: 24,
            padding: 8,
            borderRadius: 999,
            backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
        },
        content: {
            flex: 1,
            paddingHorizontal: 24,
        },
    });

    return (
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <StatusBar style="light" />

            <TouchableWithoutFeedback onPress={router.back}>
                <View style={{ flex: 1 }} />
            </TouchableWithoutFeedback>

            <GestureDetector gesture={gesture}>
                <Animated.View style={[styles.container, bottomSheetStyle]}>
                    {/* Header / Close Button */}
                    <View style={styles.header}>
                        <View style={{ width: 48, height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : '#E5E7EB' }} />

                    </View>

                    <ScrollView
                        style={styles.content}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 60 }}
                    >
                        <View style={{ paddingTop: 16 }}>

                            {/* Header Section */}
                            <View style={{ alignItems: 'center', marginBottom: 32 }}>
                                <Text style={{ fontSize: 40, fontWeight: '800', color: isDark ? 'white' : '#111827', textAlign: 'center', marginBottom: 4 }}>
                                    {word.text}
                                </Text>
                                <Text style={{ fontSize: 20, color: isDark ? '#9CA3AF' : '#6B7280', fontWeight: '500' }}>
                                    {word.translation}
                                </Text>
                            </View>

                            {/* Audio & Chips */}
                            <View style={{ flexDirection: 'column', gap: 16, alignItems: 'center', marginBottom: 32 }}>
                                {/* Audio Pill */}
                                <TouchableOpacity
                                    onPress={() => {
                                        Speech.speak(word.text, {
                                            language: getLanguageCode(word.targetLanguage),
                                            rate: 0.9,
                                        })
                                    }}
                                    style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 20, paddingVertical: 8, borderRadius: 999, backgroundColor: isDark ? '#1F2937' : 'white', borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 }}
                                >
                                    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#135bec', alignItems: 'center', justifyContent: 'center', marginRight: 12, shadowColor: '#135bec', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6 }}>
                                        <Volume2 size={20} color="white" />
                                    </View>
                                    <View>
                                        <Text style={{ fontSize: 10, color: isDark ? '#9CA3AF' : '#9CA3AF', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>Telaffuz</Text>
                                        <Text style={{ fontSize: 13, color: isDark ? '#D1D5DB' : '#374151', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                                            {word.phonetic || '/.../'}
                                        </Text>
                                    </View>
                                </TouchableOpacity>

                                {/* Meta Chips */}
                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                    <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#F3F4F6' }}>
                                        <Text style={{ fontSize: 12, fontWeight: '600', color: isDark ? '#D1D5DB' : '#4B5563' }}>
                                            {{
                                                noun: 'İsim',
                                                verb: 'Fiil',
                                                adjective: 'Sıfat',
                                                adverb: 'Zarf',
                                                phrase: 'İfade',
                                                preposition: 'Edat',
                                                conjunction: 'Bağlaç',
                                                pronoun: 'Zamir',
                                                interjection: 'Ünlem'
                                            }[word.type?.toLowerCase()] || word.type}
                                        </Text>
                                    </View>
                                    {word.level && (
                                        <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(19, 91, 236, 0.1)' }}>
                                            <Text style={{ fontSize: 12, fontWeight: '700', color: '#135bec' }}>
                                                {word.level}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Divider */}
                            <View style={{ height: 1, width: '100%', backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', marginBottom: 24 }} />

                            {/* Context Section */}
                            <View>
                                {/* Header for Context - Matches AddModal */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 4 }}>
                                    <Text style={{ fontSize: 12, fontWeight: '700', color: isDark ? '#6B7280' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1 }}>
                                        BAĞLAMSAL KULLANIM
                                    </Text>
                                </View>

                                <View style={{ gap: 12 }}>
                                    {word.exampleSentences.map((item, index) => (
                                        <View key={index} style={{
                                            padding: 16,
                                            borderRadius: 16,
                                            backgroundColor: isDark ? '#1F2937' : 'white',
                                            borderWidth: 1,
                                            borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'transparent',
                                            shadowColor: '#000',
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: isDark ? 0 : 0.05,
                                            shadowRadius: 8
                                        }}>
                                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: isDark ? 'rgba(19, 91, 236, 0.2)' : '#DBEAFE', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#135bec' }}>{index + 1}</Text>
                                                </View>
                                                <View style={{ flex: 1, gap: 4 }}>
                                                    <Text style={{ fontSize: 16, fontWeight: '500', color: isDark ? '#F3F4F6' : '#111827', lineHeight: 22 }}>
                                                        {/* Highlight the word if present in sentence */}
                                                        {item.original.split(new RegExp(`(${word.text})`, 'gi')).map((part, i, arr) => (
                                                            <Text key={i} style={part.toLowerCase() === word.text.toLowerCase() ? { color: '#135bec', fontWeight: '700', backgroundColor: 'rgba(19, 91, 236, 0.1)' } : {}}>
                                                                {part}
                                                            </Text>
                                                        ))}
                                                    </Text>
                                                    <Text style={{ fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', fontStyle: 'italic' }}>
                                                        {item.translated}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            </View>

                        </View>
                    </ScrollView>
                </Animated.View>
            </GestureDetector>
        </View>
    );
}
