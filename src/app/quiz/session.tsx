import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { QuestionCard } from '../../components/quiz/QuestionCard';
import { QuizService } from '../../services/quiz/QuizService';
import { useQuizStore } from '../../store/quiz-store';

export default function QuizSessionScreen() {
    const router = useRouter();
    const activeQuiz = useQuizStore(state => state.activeQuiz);
    const nextQuestion = useQuizStore(state => state.nextQuestion);

    // Local State
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isprocessing, setProcessing] = useState(false);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
    const [correctAnswer, setCorrectAnswer] = useState<string | undefined>(undefined);

    const startTimeRef = useRef<number>(Date.now());

    // Timer (Countdown) - Initialize safely
    const mode = activeQuiz?.mode || 'full';
    const TOTAL_TIME = mode === 'mini' ? 45 : 90; // seconds
    const [secondsRemaining, setSecondsRemaining] = useState(TOTAL_TIME);

    // Initial check effect
    useEffect(() => {
        if (!activeQuiz || activeQuiz.status !== 'active') {
            // Only alert if we really truly don't have one after mount
            // But sometimes it might be null for a split second?
            // Let's log it.
            console.log("SessionScreen: No active quiz found, redirecting");
            // Alert.alert('No Active Session', 'Starting a new one...'); // User found this annoying
            router.replace('/quiz/intro' as any);
        } else {
            startTimeRef.current = Date.now();
        }
    }, [activeQuiz?.sessionId]); // Only run if ID changes

    // Timer Effect
    useEffect(() => {
        if (!activeQuiz) return;
        const timer = setInterval(() => {
            setSecondsRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [activeQuiz]); // Depend on activeQuiz to ensure we have one before starting logic



    const handleAnswer = async (answer: string) => {
        if (isprocessing || !activeQuiz) return;

        setProcessing(true);
        setSelectedOption(answer);

        const timeTaken = Date.now() - startTimeRef.current;
        const currentQuestion = activeQuiz.questions[activeQuiz.currentQuestionIndex];

        // Optimistic UI
        const isCorrect = answer === currentQuestion.correctAnswer;
        setFeedback(isCorrect ? 'correct' : 'wrong');
        setCorrectAnswer(currentQuestion.correctAnswer);

        // Haptics
        if (isCorrect) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }

        // Processing (Submit to Logic)
        QuizService.submitAnswer(currentQuestion.id, answer, timeTaken);

        // Delay for feedback
        setTimeout(() => {
            if (activeQuiz.currentQuestionIndex >= activeQuiz.totalQuestions - 1) {
                const timeUsedSec = TOTAL_TIME - secondsRemaining;
                QuizService.completeSession(timeUsedSec * 1000, TOTAL_TIME * 1000);
                router.replace('/quiz/result' as any);
            } else {
                nextQuestion();
                setSelectedOption(null);
                setFeedback(null);
                setProcessing(false);
                setCorrectAnswer(undefined);
                startTimeRef.current = Date.now();
            }
        }, 1200);
    };

    const handleQuit = () => {
        Alert.alert(
            "Çıkış Yap?",
            "İlerlemeniz kaydedilmeyecek.",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Çık", style: "destructive", onPress: () => {
                        useQuizStore.getState().endQuiz('aborted');
                        router.replace('/(tabs)');
                    }
                }
            ]
        );
    };

    const formatTime = (totalSeconds: number) => {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (!activeQuiz) return null;

    const currentQuestion = activeQuiz.questions[activeQuiz.currentQuestionIndex];
    const progress = ((activeQuiz.currentQuestionIndex + 1) / activeQuiz.totalQuestions) * 100;

    return (
        <View className="flex-1">

            {/* Header: Progress & Timer */}
            <View className="px-6 py-4 flex-col space-y-4">

                {/* Row 1: Timer Bar + Time Text */}
                <View className="flex-row items-center space-x-3">
                    {/* Timer Progress Bar (Expands) */}
                    <View className="flex-1 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mr-4">
                        <View
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                                width: `${(secondsRemaining / TOTAL_TIME) * 100}%`,

                                backgroundColor: secondsRemaining > TOTAL_TIME * 0.6 ? '#3B82F6' : // Blue
                                    secondsRemaining > TOTAL_TIME * 0.3 ? '#8B5CF6' : // Purple
                                        '#EF4444' // Red
                            }}
                        />
                    </View>

                    {/* Timer Text (Fixed) */}
                    <View className={`px-2 py-1 rounded-md ${secondsRemaining < 10 ? 'bg-red-100 dark:bg-red-900/40' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                        <Text className={`text-xs font-bold font-mono ${secondsRemaining < 10 ? 'text-red-600 dark:text-red-400' : 'text-zinc-600 dark:text-zinc-400'}`}>
                            {formatTime(secondsRemaining)}
                        </Text>
                    </View>
                </View>

                {/* Row 2: Question Index + Question Progress Bar */}
                <View className="flex-row items-center space-x-3 mt-2">
                    {/* Index (Fixed) */}
                    <Text className="font-bold text-zinc-500 dark:text-zinc-400 text-sm w-10">
                        {activeQuiz.currentQuestionIndex + 1}/{activeQuiz.totalQuestions}
                    </Text>

                    {/* Question Progress Bar (Expands) */}
                    <View className="flex-1 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <View
                            className="h-full bg-zinc-900 dark:bg-zinc-400 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </View>
                </View>

            </View>

            {/* Question Card */}
            <View className="flex-1 mt-4">
                <QuestionCard
                    question={currentQuestion}
                    selectedOption={selectedOption}
                    onAnswer={handleAnswer}
                    disabled={isprocessing}
                    correctAnswer={correctAnswer}
                />
            </View>

        </View>
    );
}
