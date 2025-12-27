import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

export default function AddWordModal() {
    const router = useRouter();
    const [word, setWord] = useState('');

    return (
        <View className="flex-1 justify-end">
            <StatusBar style="light" />

            {/* Backdrop - Tap to Dismiss / Keyboard Dismiss */}
            <TouchableWithoutFeedback onPress={() => {
                Keyboard.dismiss();
                router.back();
            }}>
                <View className="absolute inset-0 bg-black/60" />
            </TouchableWithoutFeedback>

            {/* Bottom Sheet Content */}
            <View className="w-full bg-background-light dark:bg-surface-dark rounded-t-[32px] overflow-hidden shadow-2xl h-[60%]">
                {/* Drag Handle */}
                <View className="w-full items-center pt-3 pb-2" onStartShouldSetResponder={() => true}>
                    <View className="h-1.5 w-12 rounded-full bg-gray-300 dark:bg-white/20" />
                </View>

                <KeyboardAvoidingView
                    behavior={Platform.select({ ios: 'padding', android: 'height' })}
                    className="flex-1"
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View className="flex-1 px-6 justify-between pb-8">
                            <View>
                                {/* Header */}
                                <View className="pb-4 pt-2 flex-row items-center justify-between z-10">
                                    <Text className="text-[24px] font-bold text-text-primary dark:text-white tracking-tight font-display">
                                        Yeni Kelime Ekle
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => router.back()}
                                        className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 items-center justify-center"
                                    >
                                        <X size={18} color="#6B7280" className="dark:text-gray-400" />
                                    </TouchableOpacity>
                                </View>

                                {/* Input Area */}
                                <View className="relative mb-6">
                                    <TextInput
                                        className="w-full text-[32px] font-medium text-text-primary dark:text-white min-h-[80px] max-h-[160px] leading-snug"
                                        placeholder="Kelime nedir?"
                                        placeholderTextColor="#9CA3AF"
                                        multiline
                                        autoFocus
                                        value={word}
                                        onChangeText={setWord}
                                        style={{ textAlignVertical: 'top' }}
                                    />
                                </View>
                            </View>

                            {/* Add Button */}
                            <TouchableOpacity className="w-full h-[56px] rounded-[18px] overflow-hidden shadow-xl shadow-primary/40 flex-row items-center justify-center gap-2 active:scale-[0.98] border border-white/10 dark:border-white/5 bg-primary">
                                <LinearGradient
                                    colors={['#5B58F3', '#4F46E5']}
                                    className="absolute inset-0"
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                />
                                <Plus size={22} color="white" strokeWidth={2.5} />
                                <Text className="text-white text-[16px] font-bold tracking-wide shadow-sm">
                                    Sözlüğe Ekle
                                </Text>
                            </TouchableOpacity>

                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </View>
        </View>
    );
}
