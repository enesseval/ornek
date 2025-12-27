import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Plus, Sparkles, X } from 'lucide-react-native';
import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AddWordScreen() {
    const router = useRouter();
    const [word, setWord] = useState('');

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <View className="px-6 pt-12 pb-4 flex-row items-center justify-between z-10 bg-background-light dark:bg-background-dark">
                <Text className="text-[28px] font-bold text-text-primary dark:text-white tracking-tight font-display">
                    Yeni Kelime
                </Text>
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 items-center justify-center"
                >
                    <X size={20} color="#6B7280" className="dark:text-gray-400" />
                </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View className="flex-1 px-6 pt-6">

                {/* Input Area */}
                <View className="relative mb-8">
                    <TextInput
                        className="w-full text-[32px] font-medium text-text-primary dark:text-white min-h-[120px] leading-snug"
                        placeholder="Kelime nedir?"
                        placeholderTextColor="#9CA3AF"
                        multiline
                        autoFocus
                        value={word}
                        onChangeText={setWord}
                        style={{ textAlignVertical: 'top' }}
                    />

                    {/* AI Auto-Detect Badge */}
                    <View className="flex-row items-center gap-2 mt-4">
                        <View className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10">
                            <Sparkles size={14} color="#5B58F3" style={{ opacity: 0.8 }} />
                            <Text className="text-[11px] font-bold tracking-wide uppercase text-primary">
                                AI Otomatik Algılama
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="flex-1" />

                {/* Add Button */}
                <View className="pb-10">
                    <TouchableOpacity className="w-full h-[64px] rounded-[24px] overflow-hidden shadow-lg shadow-primary/30 flex-row items-center justify-center gap-2 active:scale-[0.98]">
                        <LinearGradient
                            colors={['#5B58F3', '#4F46E5']}
                            className="absolute inset-0"
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        />
                        <Plus size={24} color="white" strokeWidth={2.5} />
                        <Text className="text-white text-[17px] font-bold tracking-wide">
                            Sözlüğe Ekle
                        </Text>
                    </TouchableOpacity>

                    <Text className="text-center text-[12px] font-medium text-gray-400 dark:text-gray-600 mt-4 opacity-70">
                        Tanım ve örnekleri yapay zeka dolduracak
                    </Text>
                </View>

            </View>
        </View>
    );
}
