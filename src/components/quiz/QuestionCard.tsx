import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Question } from '../../types/quiz';
import { ListeningQuestion } from './QuestionTypes/Listening';
import { MultipleChoice } from './QuestionTypes/MultipleChoice';
import ScrambledWord from './QuestionTypes/ScrambledWord';

interface QuestionCardProps {
    question: Question;
    selectedOption: string | null;
    onAnswer: (answer: string) => void;
    disabled?: boolean;
    correctAnswer?: string;
}

export const QuestionCard = ({ question, selectedOption, onAnswer, disabled, correctAnswer }: QuestionCardProps) => {

    const renderContent = () => {
        switch (question.type) {
            case 'MULTIPLE_CHOICE':
            case 'REVERSE_MULTIPLE_CHOICE':
            case 'FILL_BLANK':
            case 'TRUE_FALSE':
                // Reuse Multiple Choice layout
                return (
                    <MultipleChoice
                        question={question}
                        selectedOption={selectedOption}
                        onSelect={onAnswer}
                        disabled={!!disabled}
                        correctAnswer={correctAnswer}
                    />
                );
            case 'SCRAMBLED':
                return (
                    <ScrambledWord
                        question={question}
                        onAnswer={onAnswer}
                        disabled={disabled}
                    />
                );
            case 'LISTENING':
                return (
                    <ListeningQuestion
                        question={question}
                        onAnswer={onAnswer}
                        disabled={!!disabled}
                        correctAnswer={correctAnswer}
                        selectedOption={selectedOption}
                    />
                );
            default:
                return (
                    <Text className="text-red-500 text-center mt-10">Unsupported Question Type: {question.type}</Text>
                );
        }
    };

    return (
        <ScrollView className="flex-1 w-full px-6" contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Standard Header - Hidden for Listening as it has its own hero section */}
            {question.type !== 'LISTENING' && (
                <View className="mb-8 mt-4">
                    <Text className="text-2xl font-bold text-zinc-900 dark:text-white text-center leading-relaxed">
                        {question.questionText}
                    </Text>
                    {question.meta?.scrambled && (
                        <Text className="text-zinc-500 text-center mt-2">
                            Kelimeyi oluşturmak için harflere tıkla
                        </Text>
                    )}
                    {question.type === 'TRUE_FALSE' && question.meta?.displayedTranslation && (
                        <View className="mt-4 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl w-full">
                            <Text className="text-xl text-zinc-600 dark:text-zinc-300 text-center font-medium">
                                {question.meta.displayedTranslation}
                            </Text>
                            <Text className="text-sm text-zinc-400 text-center mt-2">
                                Bu anlam doğru mu?
                            </Text>
                        </View>
                    )}
                </View>
            )}

            {renderContent()}
        </ScrollView>
    );
};
