import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import {
    CheckCircle,
    Edit2,
    Search,
    Send,
    Sparkles,
    Terminal,
    Volume2,
    X
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import React, { useReducer } from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
    ViewStyle
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { DevLogViewer } from '../components/DevLogViewer';

import { analyzeWordStream } from '../services/gemini';
import { useOnboardingStore } from '../store/onboarding-store';
import { useWordStore } from '../store/word-store';
import { MetaChunk, SentenceChunk } from '../types/streaming';
import { getLanguageCode } from '../utils/language';

// --- STATE MANAGEMENT (Reducer) ---

type AddWordState = {
    status: 'IDLE' | 'STREAMING' | 'EDITING' | 'SUCCESS' | 'ERROR';
    errorMessage: string;

    // Core Data
    inputQuery: string;
    meta: MetaChunk | null;
    sentences: SentenceChunk[];

    // Edit Mode State (User overrides)
    editedWord: string;
    editedMeaning: string;
    editedSentences: SentenceChunk[];

    showDevLogs: boolean;
};

type Action =
    | { type: 'SET_QUERY', query: string }
    | { type: 'START_STREAM' }
    | { type: 'META_RECEIVED', payload: MetaChunk }
    | { type: 'SENTENCE_RECEIVED', payload: SentenceChunk }
    | { type: 'STREAM_COMPLETE' }
    | { type: 'ERROR', message: string }
    | { type: 'RESET' }
    | { type: 'TOGGLE_LOGS', visible: boolean }
    // Edit Actions
    | { type: 'UPDATE_WORD', text: string }
    | { type: 'UPDATE_MEANING', text: string }
    | { type: 'UPDATE_SENTENCE', index: number, field: 'target' | 'native', text: string }
    | { type: 'START_EDITING' };

const INITIAL_STATE: AddWordState = {
    status: 'IDLE',
    errorMessage: '',
    inputQuery: '',
    meta: null,
    sentences: [],
    editedWord: '',
    editedMeaning: '',
    editedSentences: [],
    showDevLogs: false
};

function reducer(state: AddWordState, action: Action): AddWordState {
    switch (action.type) {
        case 'SET_QUERY':
            return { ...state, inputQuery: action.query };
        case 'START_STREAM':
            return {
                ...state,
                status: 'STREAMING',
                errorMessage: '',
                meta: null,
                sentences: [],
                editedWord: '',
                editedMeaning: '',
                editedSentences: []
            };
        case 'META_RECEIVED':
            return {
                ...state,
                meta: action.payload,
                // Initialize edit state with AI data
                editedWord: action.payload.word,
                editedMeaning: action.payload.meaning
            };
        case 'SENTENCE_RECEIVED':
            return {
                ...state,
                sentences: [...state.sentences, action.payload],
                editedSentences: [...state.editedSentences, action.payload]
            };
        case 'STREAM_COMPLETE':
            // Automatically switch to SUCCESS unless we faced an error mid-stream? 
            // Actually, keep it in STREAMING/SUCCESS to show data. 
            // 'SUCCESS' just means "Ready to Save".
            return { ...state, status: 'SUCCESS' };
        case 'ERROR':
            return { ...state, status: 'ERROR', errorMessage: action.message };
        case 'RESET':
            return INITIAL_STATE;
        case 'TOGGLE_LOGS':
            return { ...state, showDevLogs: action.visible };

        case 'START_EDITING':
            return { ...state, status: 'EDITING' };
        case 'UPDATE_WORD':
            return { ...state, editedWord: action.text };
        case 'UPDATE_MEANING':
            return { ...state, editedMeaning: action.text };
        case 'UPDATE_SENTENCE':
            const newSentences = [...state.editedSentences];
            newSentences[action.index] = {
                ...newSentences[action.index],
                [action.field]: action.text
            };
            return { ...state, editedSentences: newSentences };

        default:
            return state;
    }
}

export default function AddWordModal() {
    const router = useRouter();
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

    const { nativeLanguage, targetLanguage, interests, level, age, gender } = useOnboardingStore();
    const { addWord } = useWordStore();

    // --- STREAMING LOGIC ---
    const handleSearch = async () => {
        if (!state.inputQuery.trim()) return;

        Keyboard.dismiss();
        dispatch({ type: 'START_STREAM' });

        const nLang = nativeLanguage || 'Turkish';
        const tLang = targetLanguage || 'English';

        await analyzeWordStream(
            state.inputQuery,
            nLang, tLang, level, interests, age, gender,
            {
                onMeta: (data) => {
                    dispatch({ type: 'META_RECEIVED', payload: data });
                    // Auto-Play TTS if settings allow (Assuming YES for now)
                    Speech.speak(data.word, {
                        language: getLanguageCode(tLang),
                        rate: 0.9
                    });
                },
                onSentence: (data) => {
                    dispatch({ type: 'SENTENCE_RECEIVED', payload: data });
                },
                onError: (error) => {
                    dispatch({ type: 'ERROR', message: error.message });
                },
                onComplete: () => {
                    dispatch({ type: 'STREAM_COMPLETE' });
                }
            }
        );
    };

    const handleSave = () => {
        if (!state.meta) return;

        const newWord = {
            id: Date.now().toString(),
            text: state.editedWord, // Use Edited Version
            translation: state.editedMeaning, // Use Edited Version
            type: state.meta.tags.pos,
            definition: '',
            meanings: [{
                type: state.meta.tags.pos,
                translation: state.editedMeaning,
            }],
            exampleSentences: state.editedSentences.map(s => ({
                original: s.target,
                translated: s.native
            })),
            createdAt: new Date().toISOString(),
            nativeLanguage: nativeLanguage || 'Turkish',
            targetLanguage: getLanguageCode(targetLanguage || 'English'),
            phonetic: state.meta.phonetic || '',
            level: state.meta.tags.level
        };

        addWord(newWord);
        router.back();
    };

    // --- ANIMATIONS & GESTURES ---
    const translateY = useSharedValue(0);
    const context = useSharedValue({ y: 0 });

    const gesture = Gesture.Pan()
        .onStart(() => { context.value = { y: translateY.value }; })
        .onUpdate((event) => {
            if (event.translationY > 0) translateY.value = event.translationY + context.value.y;
        })
        .onEnd((event) => {
            if (event.translationY > 100 || event.velocityY > 500) {
                runOnJS(router.back)();
            } else {
                translateY.value = withSpring(0, { damping: 50 });
            }
        });

    const bottomSheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

    // --- SUB-COMPONENTS ---

    // 1. Optimistic Header (Shows immediately)
    const HeaderSection = () => (
        <View style={{ alignItems: 'center', marginVertical: 24 }}>
            {!state.meta ? (
                // Optimistic Loading State
                <View style={{ gap: 8, alignItems: 'center' }}>
                    {state.status === 'ERROR' ? (
                        <>
                            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(239, 68, 68, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                                <X size={32} color="#EF4444" />
                            </View>
                            <Text style={{ fontSize: 18, fontWeight: '700', color: isDark ? '#F87171' : '#DC2626', textAlign: 'center' }}>
                                Bağlantı Hatası
                            </Text>
                            <Text style={{ fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', textAlign: 'center', maxWidth: '80%' }}>
                                {state.errorMessage || 'AI servisine ulaşılamadı. Lütfen tekrar deneyin.'}
                            </Text>
                            <TouchableOpacity
                                onPress={handleSearch}
                                style={{
                                    marginTop: 16,
                                    paddingHorizontal: 20,
                                    paddingVertical: 10,
                                    backgroundColor: isDark ? '#1F2937' : 'white',
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB'
                                }}>
                                <Text style={{ color: isDark ? 'white' : '#111827', fontWeight: '600' }}>Tekrar Dene</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Text style={{ fontSize: 32, fontWeight: '800', color: isDark ? 'white' : '#111827' }}>
                                {state.inputQuery}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 }}>
                                <ActivityIndicator size="small" color="#135bec" />
                                <Text style={{ fontSize: 13, color: isDark ? '#9CA3AF' : '#6B7280' }}>Analiz ediliyor...</Text>
                            </View>
                        </>
                    )}
                </View>
            ) : (
                // Results State (or Editing)
                <View style={{ alignItems: 'center', width: '100%' }}>

                    {/* Typo Correction Banner */}
                    {state.meta.is_correction && (
                        <View style={{ flexDirection: 'row', gap: 8, backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: 12, borderRadius: 12, marginBottom: 16 }}>
                            <Sparkles size={18} color="#F59E0B" />
                            <Text style={{ color: '#D97706', fontSize: 13 }}>
                                "{state.meta.original_query}" yerine <Text style={{ fontWeight: 'bold' }}>"{state.meta.word}"</Text> gösteriliyor.
                            </Text>
                        </View>
                    )}

                    {/* Word & Meaning Inputs/Text */}
                    {state.status === 'EDITING' ? (
                        <View style={{ width: '100%', gap: 12 }}>
                            <TextInput
                                value={state.editedWord}
                                onChangeText={t => dispatch({ type: 'UPDATE_WORD', text: t })}
                                style={{ fontSize: 32, fontWeight: '800', color: isDark ? 'white' : '#111827', textAlign: 'center', borderBottomWidth: 1, borderColor: '#135bec' }}
                            />
                            <TextInput
                                value={state.editedMeaning}
                                onChangeText={t => dispatch({ type: 'UPDATE_MEANING', text: t })}
                                style={{ fontSize: 20, color: isDark ? '#D1D5DB' : '#4B5563', textAlign: 'center', borderBottomWidth: 1, borderColor: '#135bec' }}
                            />
                        </View>
                    ) : (
                        <>
                            <Text style={{ fontSize: 40, fontWeight: '800', color: isDark ? 'white' : '#111827', textAlign: 'center' }}>
                                {state.editedWord}
                            </Text>
                            <Text style={{ fontSize: 20, color: isDark ? '#9CA3AF' : '#6B7280', fontWeight: '500', marginTop: 4 }}>
                                {state.editedMeaning}
                            </Text>
                        </>
                    )}

                    {/* Meta Tags & Audio */}
                    <View style={{ flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'center' }}>
                        <TouchableOpacity
                            onPress={() => Speech.speak(state.editedWord, { language: getLanguageCode(targetLanguage || 'English') })}
                            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isDark ? '#1F2937' : 'white', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }}
                        >
                            <Volume2 size={20} color="#135bec" />
                        </TouchableOpacity>

                        <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#F3F4F6' }}>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: isDark ? '#D1D5DB' : '#4B5563' }}>
                                {state.meta.tags.pos}
                            </Text>
                        </View>
                        <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(19, 91, 236, 0.1)' }}>
                            <Text style={{ fontSize: 12, fontWeight: '700', color: '#135bec' }}>
                                {state.meta.tags.level}
                            </Text>
                        </View>

                        {/* Edit Button */}
                        {state.status !== 'EDITING' && (
                            <TouchableOpacity
                                onPress={() => dispatch({ type: 'START_EDITING' })}
                                style={{ marginLeft: 8 }}
                            >
                                <Edit2 size={18} color={isDark ? '#6B7280' : '#9CA3AF'} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}
        </View>
    );

    // 2. Sentences List
    const SentencesSection = () => (
        <View style={{ gap: 16, paddingBottom: 100 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: isDark ? '#6B7280' : '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1 }}>
                BAĞLAMSAL KULLANIM
            </Text>

            {/* Show loaded sentences */}
            {state.editedSentences.map((item, index) => (
                <View key={index} style={{
                    padding: 16,
                    borderRadius: 16,
                    backgroundColor: isDark ? '#1F2937' : 'white',
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'transparent',
                }}>
                    <View style={{ flexDirection: 'row', gap: 12 }}>
                        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: isDark ? 'rgba(19, 91, 236, 0.2)' : '#DBEAFE', alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 12, fontWeight: '700', color: '#135bec' }}>{index + 1}</Text>
                        </View>

                        <View style={{ flex: 1, gap: 4 }}>
                            {state.status === 'EDITING' ? (
                                <>
                                    <TextInput
                                        value={item.target}
                                        onChangeText={t => dispatch({ type: 'UPDATE_SENTENCE', index, field: 'target', text: t })}
                                        multiline
                                        style={{ color: isDark ? 'white' : '#111827', fontSize: 16, borderBottomWidth: 0.5, borderColor: '#135bec', paddingVertical: 4 }}
                                    />
                                    <TextInput
                                        value={item.native}
                                        onChangeText={t => dispatch({ type: 'UPDATE_SENTENCE', index, field: 'native', text: t })}
                                        multiline
                                        style={{ color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 14, fontStyle: 'italic', borderBottomWidth: 0.5, borderColor: '#135bec', paddingVertical: 4 }}
                                    />
                                </>
                            ) : (
                                <>
                                    <Text style={{ fontSize: 16, fontWeight: '500', color: isDark ? '#F3F4F6' : '#111827', lineHeight: 22 }}>
                                        {item.target}
                                    </Text>
                                    <Text style={{ fontSize: 14, color: isDark ? '#9CA3AF' : '#6B7280', fontStyle: 'italic' }}>
                                        {item.native}
                                    </Text>
                                </>
                            )}
                        </View>
                    </View>
                </View>
            ))}

            {/* Skeleton for remaining sentences (while streaming) */}
            {state.status === 'STREAMING' && state.editedSentences.length < 5 && (
                <Animated.View style={{
                    height: 80,
                    width: '100%',
                    backgroundColor: isDark ? '#1F2937' : '#E5E7EB',
                    borderRadius: 16,
                    opacity: 0.5
                }} />
            )}
        </View>
    );

    return (
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <StatusBar style="light" />
            <DevLogViewer visible={state.showDevLogs} onClose={() => dispatch({ type: 'TOGGLE_LOGS', visible: false })} />

            <TouchableWithoutFeedback onPress={router.back}>
                <View style={{ flex: 1 }} />
            </TouchableWithoutFeedback>

            <GestureDetector gesture={gesture}>
                <Animated.View style={[styles.container(isDark), bottomSheetStyle]}>

                    {/* Header Handle */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => dispatch({ type: 'TOGGLE_LOGS', visible: true })} style={styles.devLogButton(isDark)}>
                            <Terminal size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
                        </TouchableOpacity>
                        <View style={{ width: 48, height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : '#E5E7EB' }} />
                        <TouchableOpacity onPress={router.back} style={styles.closeButton(isDark)}>
                            <X size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
                        </TouchableOpacity>
                    </View>

                    {state.status === 'IDLE' ? (
                        /* SEARCH VIEW */
                        <View style={{ padding: 24 }}>
                            <Text style={{ fontSize: 24, fontWeight: '800', color: isDark ? 'white' : '#111827', marginBottom: 16 }}>
                                Yeni Kelime Ekle
                            </Text>
                            <View style={styles.inputContainer(isDark)}>
                                <Search size={24} color={isDark ? '#9CA3AF' : '#9CA3AF'} style={{ marginRight: 12 }} />
                                <TextInput
                                    style={{ height: 36, flex: 1, fontSize: 18, color: isDark ? 'white' : '#111827', fontWeight: '500' }}
                                    placeholder="Kelime yazın..."
                                    placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
                                    value={state.inputQuery}
                                    onChangeText={(t) => dispatch({ type: 'SET_QUERY', query: t })}
                                    onSubmitEditing={handleSearch}
                                    autoFocus
                                    returnKeyType="search"
                                />
                                {state.inputQuery.length > 0 && (
                                    <TouchableOpacity onPress={handleSearch} style={{ backgroundColor: '#135bec', padding: 8, borderRadius: 10 }}>
                                        <Send size={18} color="white" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ) : (
                        /* RESULTS VIEW with Sticky Footer Logic */
                        <View style={{ flex: 1 }}>
                            <ScrollView
                                style={{ flex: 1, paddingHorizontal: 24 }}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                            >
                                <HeaderSection />
                                <View style={{ height: 1, width: '100%', backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', marginBottom: 24 }} />
                                <SentencesSection />
                            </ScrollView>

                            {/* STICKY FOOTER */}
                            <KeyboardAvoidingView
                                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                                style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0,
                                    backgroundColor: isDark ? '#101622' : '#F6F6F8', // Match container bg
                                    borderTopWidth: 1,
                                    borderTopColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                                    paddingHorizontal: 24,
                                    paddingTop: 16,
                                    paddingBottom: 32 + (Platform.OS === 'ios' ? 0 : 0) // Safe area
                                }}
                            >
                                <TouchableOpacity
                                    onPress={handleSave}
                                    disabled={!state.meta}
                                    style={{
                                        backgroundColor: state.meta ? '#135bec' : '#4B5563',
                                        borderRadius: 16,
                                        height: 56,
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
                                    <Text style={{ color: 'white', fontSize: 17, fontWeight: '700' }}>
                                        {state.status === 'EDITING' ? 'Değişikliklerle Kaydet' : 'Kelimeyi Ekle'}
                                    </Text>
                                    <CheckCircle size={20} color="white" />
                                </TouchableOpacity>
                            </KeyboardAvoidingView>
                        </View>
                    )}
                </Animated.View>
            </GestureDetector>
        </View>
    );
}

const styles = {
    container: (isDark: boolean): ViewStyle => ({
        width: '100%',
        height: '92%',
        backgroundColor: isDark ? '#101622' : '#F6F6F8',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        overflow: 'hidden' as 'hidden',
    }),
    header: {
        flexDirection: 'row' as 'row',
        justifyContent: 'center' as 'center',
        alignItems: 'center' as 'center',
        paddingVertical: 16,
        position: 'relative' as 'relative',
    },
    devLogButton: (isDark: boolean) => ({
        position: 'absolute' as 'absolute',
        left: 24,
        padding: 8,
        borderRadius: 999,
        backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
    }),
    closeButton: (isDark: boolean) => ({
        position: 'absolute' as 'absolute',
        right: 24,
        padding: 8,
        borderRadius: 999,
        backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
    }),
    inputContainer: (isDark: boolean) => ({
        flexDirection: 'row' as 'row',
        alignItems: 'center' as 'center',
        backgroundColor: isDark ? '#1F2937' : 'white',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    })
};
