import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CheckCircle, RefreshCcw, Search, Send, Sparkles, Volume2, X } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import React, { useEffect, useState } from 'react';
import { Alert, Keyboard, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { AIAnalysisResult, GeminiService } from '../services/gemini';
import { useOnboardingStore } from '../store/onboarding-store';
import { useWordStore } from '../store/word-store';

export default function AddWordModal() {
    const router = useRouter();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    // Gesture for Bottom Sheet
    const translateY = useSharedValue(0);
    const context = useSharedValue({ y: 0 });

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

    // State Machine: IDLE -> LOADING -> SUCCESS -> ERROR
    const [viewState, setViewState] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [wordInput, setWordInput] = useState('');
    const [aiData, setAiData] = useState<AIAnalysisResult | null>(null);

    const { nativeLanguage, targetLanguage, interests, level } = useOnboardingStore();
    const { addWord } = useWordStore();

    // Pulse Animation for Loading
    const pulseAnim = useSharedValue(1);

    useEffect(() => {
        if (viewState === 'LOADING') {
            pulseAnim.value = withRepeat(
                withSequence(
                    withTiming(0.5, { duration: 1000 }),
                    withTiming(1, { duration: 1000 })
                ),
                -1,
                false
            );
        } else {
            pulseAnim.value = withTiming(1);
        }
    }, [viewState]);


    const handleSearch = async () => {
        if (!wordInput.trim()) return;

        setViewState('LOADING');
        Keyboard.dismiss();

        try {
            const nLang = nativeLanguage || 'Turkish';
            const tLang = targetLanguage || 'English';

            console.log(`Analyzing: ${wordInput} (${nLang} -> ${tLang})`);

            const result = await GeminiService.analyzeWordFull(
                wordInput,
                nLang,
                tLang,
                level,
                interests
            );

            console.log('Result:', result);

            if (result && result.valid && result.data) {
                setAiData(result);
                setViewState('SUCCESS');
            } else {
                setViewState('ERROR');
            }
        } catch (error) {
            console.error('Analysis failed', error);
            setViewState('ERROR');
        }
    };

    const handleSave = async () => {
        if (!aiData?.data) return;

        try {
            const { header, tags, context } = aiData.data;
            const nLang = nativeLanguage || 'Turkish';
            const tLang = targetLanguage || 'English';

            const newWord = {
                id: Date.now().toString(),
                text: header.word,
                translation: header.meaning,
                type: tags.type,
                definition: '', // Could be added to prompt if needed
                meanings: [{
                    type: tags.type,
                    translation: header.meaning,
                }],
                exampleSentences: context.map(c => ({
                    original: c.target,
                    translated: c.native
                })),
                createdAt: new Date().toISOString(),
                nativeLanguage: nLang,
                targetLanguage: tLang,
                phonetic: header.phonetic,
                level: tags.level
            };

            addWord(newWord);

            // Show success logic (e.g. close modal)
            router.back();
            // TODO: Add toast notification here

        } catch (error) {
            Alert.alert('Hata', 'Kelime kaydedilirken bir hata oluştu');
        }
    };

    const handleRetry = () => {
        setViewState('IDLE');
        // Optional: clear input or keep it for correction? Keeping it is usually better UX.
    };

    const styles = StyleSheet.create({
        container: {
            width: '100%',
            height: '92%', // Taller modal for better view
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

    // --- Sub-Components ---

    const LoadingSkeleton = () => (
        <View style={{ gap: 24, marginTop: 40, alignItems: 'center' }}>
            {/* Header Skeleton (Word + Meaning) */}
            <View style={{ alignItems: 'center', gap: 12, width: '100%' }}>
                <Animated.View style={{ height: 48, width: '60%', backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 12, opacity: pulseAnim }} />
                <Animated.View style={{ height: 24, width: '40%', backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 8, opacity: pulseAnim }} />
            </View>

            {/* Audio & Tags Skeleton */}
            <View style={{ width: '100%', alignItems: 'center', gap: 16 }}>
                <Animated.View style={{ height: 50, width: 140, backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 25, opacity: pulseAnim }} />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Animated.View style={{ height: 28, width: 60, backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 8, opacity: pulseAnim }} />
                    <Animated.View style={{ height: 28, width: 60, backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 8, opacity: pulseAnim }} />
                </View>
            </View>

            {/* Divider Skeleton */}
            <View style={{ height: 1, width: '100%', backgroundColor: isDark ? '#1F2937' : '#E5E7EB', marginVertical: 8 }} />

            {/* Context Skeleton */}
            <View style={{ gap: 16, width: '100%' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Animated.View style={{ height: 16, width: 120, backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 4, opacity: pulseAnim }} />
                </View>
                {[1, 2, 3].map(i => (
                    <Animated.View key={i} style={{ height: 80, width: '100%', backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderRadius: 16, opacity: pulseAnim }} />
                ))}
            </View>
        </View>
    );

    const ErrorView = () => (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 100 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                <X size={40} color="#EF4444" />
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', color: isDark ? '#FFFFFF' : '#111827', textAlign: 'center', marginBottom: 8 }}>
                Kelime bulunamadı
            </Text>
            <Text style={{ fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', textAlign: 'center', maxWidth: 250, marginBottom: 24 }}>
                Lütfen yazımı kontrol edin veya başka bir dilde deneyin.
            </Text>

            <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleRetry}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    backgroundColor: '#135bec',
                    paddingVertical: 12,
                    paddingHorizontal: 24,
                    borderRadius: 16,
                    shadowColor: '#135bec',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8
                }}
            >
                <RefreshCcw size={18} color="white" />
                <Text style={{ color: 'white', fontWeight: '600' }}>Tekrar Dene</Text>
            </TouchableOpacity>
        </View >
    );

    return (
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <StatusBar style="light" />

            {/* Touch-outside to dismiss */}
            <TouchableWithoutFeedback onPress={router.back}>
                <View style={{ flex: 1 }} />
            </TouchableWithoutFeedback>

            <GestureDetector gesture={gesture}>
                <Animated.View style={[styles.container, bottomSheetStyle]}>
                    {/* Drag Handle & Header */}
                    <View style={styles.header}>
                        <View style={{ width: 48, height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : '#E5E7EB' }} />
                        <TouchableOpacity onPress={router.back} style={styles.closeButton}>
                            <X size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
                        </TouchableOpacity>
                    </View>

                    {/* Main Scrollable Content */}
                    <ScrollView
                        style={styles.content}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >

                        {/* VIEW 1: IDLE / INPUT STATE */}
                        {viewState === 'IDLE' && (
                            <View style={{ marginTop: 24, marginBottom: 32 }}>
                                <Text style={{ fontSize: 24, fontWeight: '800', color: isDark ? 'white' : '#111827', marginBottom: 16 }}>
                                    Yeni Kelime Ekle
                                </Text>
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: isDark ? '#1F2937' : 'white',
                                    borderRadius: 16,
                                    paddingHorizontal: 16,
                                    paddingVertical: 14,
                                    borderWidth: 1,
                                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB',
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.05,
                                    shadowRadius: 4,
                                }}>
                                    <Search size={22} color={isDark ? '#9CA3AF' : '#9CA3AF'} style={{ marginRight: 12 }} />
                                    <TextInput
                                        style={{ flex: 1, fontSize: 18, color: isDark ? 'white' : '#111827', fontWeight: '500' }}
                                        placeholder="Kelime yazın..."
                                        placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                                        value={wordInput}
                                        onChangeText={setWordInput}
                                        onSubmitEditing={handleSearch}
                                        autoFocus
                                        returnKeyType="search"
                                    />
                                    {wordInput.length > 0 && (
                                        <TouchableOpacity
                                            onPress={handleSearch}
                                            style={{ backgroundColor: '#135bec', padding: 8, borderRadius: 10 }}
                                        >
                                            <Send size={18} color="white" />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <View style={{ marginTop: 32, opacity: 0.6 }}>
                                    <Text style={{ textAlign: 'center', color: isDark ? '#9CA3AF' : '#6B7280' }}>
                                        Kelimeni yaz, gerisini yapay zekaya bırak.
                                    </Text>
                                </View>
                            </View>
                        )}


                        {/* VIEW 2: LOADING SKELETON (Replaces Input) */}
                        {viewState === 'LOADING' && <LoadingSkeleton />}

                        {/* VIEW 3: ERROR (Replaces Input) */}
                        {viewState === 'ERROR' && <ErrorView />}

                        {/* VIEW 4: SUCCESS RESULT (Replaces Input) */}
                        {viewState === 'SUCCESS' && aiData?.data && (
                            <View style={{ paddingBottom: 120, paddingTop: 16 }}>

                                {/* Correction Notice */}
                                {aiData.is_correction && (
                                    <View style={{ flexDirection: 'row', gap: 8, backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: 12, borderRadius: 12, marginBottom: 24 }}>
                                        <Sparkles size={18} color="#F59E0B" />
                                        <Text style={{ color: '#D97706', fontSize: 13, flex: 1 }}>
                                            "{aiData.original_input}" yerine <Text style={{ fontWeight: 'bold' }}>"{aiData.data.header.word}"</Text> için sonuçlar gösteriliyor.
                                        </Text>
                                    </View>
                                )}

                                {/* Header Section */}
                                <View style={{ alignItems: 'center', marginBottom: 32 }}>
                                    <Text style={{ fontSize: 40, fontWeight: '800', color: isDark ? 'white' : '#111827', textAlign: 'center', marginBottom: 4 }}>
                                        {aiData.data.header.word}
                                    </Text>
                                    <Text style={{ fontSize: 20, color: isDark ? '#9CA3AF' : '#6B7280', fontWeight: '500' }}>
                                        {aiData.data.header.meaning}
                                    </Text>
                                </View>

                                {/* Audio & Chips */}
                                <View style={{ flexDirection: 'column', gap: 16, alignItems: 'center', marginBottom: 32 }}>
                                    {/* Audio Pill */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 20, paddingVertical: 8, borderRadius: 999, backgroundColor: isDark ? '#1F2937' : 'white', borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 }}>
                                        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#135bec', alignItems: 'center', justifyContent: 'center', marginRight: 12, shadowColor: '#135bec', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6 }}>
                                            <Volume2 size={20} color="white" />
                                        </View>
                                        <View>
                                            <Text style={{ fontSize: 10, color: isDark ? '#9CA3AF' : '#9CA3AF', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>Telaffuz</Text>
                                            <Text style={{ fontSize: 13, color: isDark ? '#D1D5DB' : '#374151', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                                                {aiData.data.header.phonetic}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Meta Chips */}
                                    <View style={{ flexDirection: 'row', gap: 8 }}>
                                        <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#F3F4F6' }}>
                                            <Text style={{ fontSize: 12, fontWeight: '600', color: isDark ? '#D1D5DB' : '#4B5563' }}>
                                                {aiData.data.tags.type}
                                            </Text>
                                        </View>
                                        <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(19, 91, 236, 0.1)' }}>
                                            <Text style={{ fontSize: 12, fontWeight: '700', color: '#135bec' }}>
                                                {aiData.data.tags.level}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, width: '100%', backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', marginBottom: 24 }} />

                                {/* Context Section */}
                                <View>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 4 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '700', color: isDark ? '#6B7280' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1 }}>
                                            BAĞLAMSAL KULLANIM
                                        </Text>
                                    </View>

                                    <View style={{ gap: 12 }}>
                                        {aiData.data.context.map((item, index) => (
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
                                                            {item.target.split(aiData.data!.header.word).map((part, i, arr) => (
                                                                <Text key={i}>
                                                                    {part}
                                                                    {i < arr.length - 1 && (
                                                                        <Text style={{ color: '#135bec', fontWeight: '700', backgroundColor: 'rgba(19, 91, 236, 0.1)' }}>{aiData.data!.header.word}</Text>
                                                                    )}
                                                                </Text>
                                                            ))}
                                                        </Text>
                                                        <Text style={{ fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', fontStyle: 'italic' }}>
                                                            {item.native}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>
                                        ))}
                                    </View>
                                </View>

                            </View>
                        )}

                    </ScrollView>

                    {/* Sticky Bottom Bar (Only visible in Success) */}
                    {viewState === 'SUCCESS' && (
                        <View style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            backgroundColor: isDark ? 'rgba(16, 22, 34, 0.9)' : 'rgba(255,255,255,0.9)',
                            paddingHorizontal: 24,
                            paddingBottom: 32,
                            paddingTop: 16,
                            borderTopWidth: 1,
                            borderTopColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'
                        }}>
                            <View style={{ flexDirection: 'row', gap: 16, height: 56 }}>
                                <TouchableOpacity
                                    onPress={handleSave}
                                    style={{
                                        flex: 1,
                                        backgroundColor: '#135bec',
                                        borderRadius: 16,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexDirection: 'row',
                                        gap: 12,
                                        shadowColor: '#135bec',
                                        shadowOffset: { width: 0, height: 8 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 12
                                    }}
                                >
                                    <Text style={{ color: 'white', fontSize: 17, fontWeight: '700' }}>Kelimeyi Ekle</Text>
                                    <CheckCircle size={20} color="white" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                </Animated.View>
            </GestureDetector>
        </View>
    );
}
