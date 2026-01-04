import clsx from 'clsx';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Question } from '../../../types/quiz';

interface Props {
    question: Question;
    selectedOption: string | null;
    onSelect: (option: string) => void;
    disabled: boolean;
    correctAnswer?: string; // If provided, shows feedback
}

export const MultipleChoice = ({ question, selectedOption, onSelect, disabled, correctAnswer }: Props) => {
    return (
        <View className="flex-1 w-full gap-3 mt-4">
            {question.options.map((option, index) => {
                const isSelected = selectedOption === option;
                const isCorrect = correctAnswer === option;
                const isWrong = isSelected && correctAnswer && correctAnswer !== option;

                // Determine style state
                let bgClass = "bg-white dark:bg-zinc-800";
                let borderClass = "border-zinc-200 dark:border-zinc-700";
                let textClass = "text-zinc-900 dark:text-white";

                if (isCorrect) {
                    bgClass = "bg-green-100 dark:bg-green-900/30";
                    borderClass = "border-green-500";
                    textClass = "text-green-800 dark:text-green-200";
                } else if (isWrong) {
                    bgClass = "bg-red-100 dark:bg-red-900/30";
                    borderClass = "border-red-500";
                    textClass = "text-red-800 dark:text-red-200";
                } else if (isSelected) {
                    bgClass = "bg-indigo-50 dark:bg-indigo-900/30";
                    borderClass = "border-indigo-500";
                    textClass = "text-indigo-900 dark:text-indigo-100";
                }

                return (
                    <TouchableOpacity
                        key={index}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            onSelect(option);
                        }}
                        disabled={disabled}
                        activeOpacity={0.7}
                        className={clsx(
                            "p-5 rounded-2xl border-2 w-full flex-row items-center transition-all",
                            bgClass,
                            borderClass
                        )}
                        accessibilityRole="button"
                        accessibilityLabel={option}
                        accessibilityHint="Douple tap to select this answer"
                    >
                        <View className={clsx(
                            "w-8 h-8 rounded-full border-2 justify-center items-center mr-4",
                            isSelected || isCorrect || isWrong ? borderClass.replace('border-', 'border-') : "border-zinc-300 dark:border-zinc-600"
                        )}>
                            {isSelected || isCorrect ? (
                                <View className={clsx("w-4 h-4 rounded-full", isWrong ? "bg-red-500" : "bg-indigo-500", isCorrect && "bg-green-500")} />
                            ) : (
                                <Text className="text-zinc-400 font-bold">{['A', 'B', 'C', 'D'][index]}</Text>
                            )}
                        </View>
                        <Text className={clsx("text-lg font-medium", textClass)}>
                            {option}
                        </Text>
                    </TouchableOpacity>
                );
            })}

            {/* Translation Reveal for Fill Blank */}
            {question.type === 'FILL_BLANK' && selectedOption && question.meta?.translation && (
                <View className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-500/30">
                    <Text className="text-center text-indigo-800 dark:text-indigo-200 font-medium">
                        {question.meta.translation}
                    </Text>
                </View>
            )}
        </View>
    );
};
