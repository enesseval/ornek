import { useOnboardingStore } from '@/store/onboarding-store';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, Flag, Flame, Play, Search } from 'lucide-react-native';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const WORDS = [
    { id: 1, word: 'Ephemeral', type: 'sıfat', def: 'Çok kısa süren, geçici.', eng: 'Lasting for a very short time.' },
    { id: 2, word: 'Serendipity', type: 'isim', def: 'Şans eseri değerli bir şey bulma.', eng: 'Development of events by chance.' },
    { id: 3, word: 'Petrichor', type: 'isim', def: 'Yağmur sonrası toprak kokusu.', eng: 'A pleasant smell after rain.' },
    { id: 4, word: 'Luminous', type: 'sıfat', def: 'Parıltılı, ışık saçan.', eng: 'Full of or shedding light.' },
];

export default function HomeScreen() {
    const { name } = useOnboardingStore();
    return (
        <View className="flex-1 bg-background-light dark:bg-black">
            <StatusBar style="auto" />

            {/* Header */}
            <SafeAreaView edges={['top']} className="px-6 pb-2 bg-background-light/95 dark:bg-black/95 z-30">
                <View className="flex-row justify-between items-center py-2">
                    {/* Streak Badge */}
                    <View className="flex-row items-center gap-2 bg-white dark:bg-[#1C1C1E] rounded-full pl-3 pr-4 py-1.5 shadow-sm border border-gray-100 dark:border-white/10">
                        <View className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-500/20 items-center justify-center">
                            <Flame size={16} color="#FF9F0A" fill="#FF9F0A" />
                        </View>
                        <Text className="text-[14px] font-bold text-text-primary dark:text-white">14</Text>
                    </View>

                    {/* Profile Image */}
                    <TouchableOpacity className="h-11 w-11 rounded-full overflow-hidden border-2 border-white dark:border-[#1C1C1E] shadow-sm">
                        <Image
                            source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDMjAhs3j-c7Bm2Ce0gpcG8d02Q5VnQec4eiFWkbzRsc5NaW-Yq0eRyYI39rXUniQOYFL5_cJbl1WFnjNHLyQNXxYKYGooYfAAEX3SeY9tnzy4SfK9DygKuCcwm9pTGhjIkvhCCreOQM7EDSn5nhu9eSgVoB1YxTcDHBzsy_2CCv6WW3eYqr_tdvdFAZafzUZnfX-KDRUUTkYH1XLsjl-v9MbCoGPfEFckPE8dtc7TqzuVDjugE-Hwi8HfhfjH5zeOzUqMIc3Lrtn8C" }}
                            className="w-full h-full"
                        />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>

                {/* Greeting */}
                <View className="mt-2 mb-6">
                    <Text className="text-[32px] leading-[1.15] font-bold text-text-primary dark:text-white font-display">
                        Öğrenmeye hazır mısın,{"\n"}
                        <Text className="text-gray-500 dark:text-gray-400">
                            {name ? `${name}?` : '?'}
                        </Text>
                    </Text>
                </View>

                {/* Daily Goal Card */}
                <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-6 shadow-sm border border-gray-100 dark:border-white/5 mb-6">
                    <View className="flex-row justify-between items-start mb-5">
                        <View>
                            <Text className="font-bold text-[17px] text-text-primary dark:text-white mb-1">Günlük Hedef</Text>
                            <Text className="text-[13px] text-gray-500 dark:text-gray-400 font-medium">25 kelimeden 17'si tekrar edildi</Text>
                        </View>
                        <View className="h-10 w-10 rounded-full bg-primary/10 dark:bg-primary/20 items-center justify-center">
                            <Flag size={20} color="#4F46E5" fill="#4F46E5" />
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-4">
                        <LinearGradient
                            colors={['#4F46E5', '#818cf8']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            className="h-full rounded-full w-[68%]"
                        />
                    </View>

                    {/* Weekly Stats */}
                    <View className="flex-row justify-between items-center">
                        <View className="flex-row -space-x-2">
                            {['P', 'S', 'Ç'].map((day, i) => (
                                <View key={day} className={`w-8 h-8 rounded-full border-[3px] border-white dark:border-[#1C1C1E] items-center justify-center ${i === 1 ? 'bg-primary z-10' : 'bg-gray-100 dark:bg-gray-800'}`}>
                                    <Text className={`text-[10px] font-bold ${i === 1 ? 'text-white' : 'text-gray-400'}`}>{day}</Text>
                                </View>
                            ))}
                        </View>
                        <Text className="text-[13px] font-semibold text-primary">%68 Tamamlandı</Text>
                    </View>
                </View>

                {/* Start Quiz Button */}
                <TouchableOpacity className="w-full bg-primary h-20 rounded-[24px] relative overflow-hidden flex-row items-center justify-between px-6 shadow-lg shadow-primary/30 active:scale-[0.98] transition-transform mb-8">
                    {/* Glow Fix */}
                    <View className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />

                    <View className="flex-row items-center gap-4">
                        <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center border border-white/10">
                            <Play size={24} color="white" fill="white" className="ml-1" />
                        </View>
                        <Text className="text-[19px] font-bold text-white tracking-tight">Quiz'e Başla</Text>
                    </View>
                    <ChevronRight size={24} color="white" className="opacity-70" />
                </TouchableOpacity>

                {/* My Vocabulary Header */}
                <View className="mb-5">
                    <Text className="text-[19px] font-bold text-text-primary dark:text-white mb-4">Kelimelerim</Text>

                    {/* Search Bar */}
                    <View className="relative mb-4">
                        <View className="absolute left-4 top-3.5 z-10">
                            <Search size={20} color="#9CA3AF" />
                        </View>
                        <TextInput
                            placeholder="Kayıtlı kelimelerde ara..."
                            placeholderTextColor="#6B7280"
                            className="w-full h-12 bg-gray-100/50 dark:bg-white/5 rounded-2xl pl-12 pr-4 text-[15px] text-text-primary dark:text-white border border-transparent focus:border-primary/50"
                        />
                    </View>

                    {/* Filters */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2.5 pb-2">
                        <TouchableOpacity className="px-5 py-2 rounded-full bg-primary shadow-sm">
                            <Text className="text-[13px] font-medium text-white">Tümü</Text>
                        </TouchableOpacity>
                        {['Favoriler', 'En Yeniler', 'Hatalar'].map(filter => (
                            <TouchableOpacity key={filter} className="px-5 py-2 rounded-full bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/10">
                                <Text className="text-[13px] font-medium text-gray-500 dark:text-gray-400">{filter}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Word List */}
                <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] shadow-sm border border-gray-100 dark:border-white/5 overflow-hidden">
                    {WORDS.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            className={`p-4 flex-row justify-between items-center active:bg-gray-50 dark:active:bg-white/5 ${index !== WORDS.length - 1 ? 'border-b border-gray-100 dark:border-white/5' : ''}`}
                        >
                            <View className="flex-1 pr-4">
                                <View className="flex-row items-center gap-2 mb-1">
                                    <Text className="text-[17px] font-bold text-text-primary dark:text-white">{item.word}</Text>
                                    <View className="bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded">
                                        <Text className="text-[11px] font-medium text-gray-500 dark:text-gray-400">{item.type}</Text>
                                    </View>
                                </View>
                                <Text className="text-[14px] text-gray-500 dark:text-gray-400 line-clamp-1" numberOfLines={1}>{item.def}</Text>
                            </View>
                            <ChevronRight size={20} color="#D1D5DB" className="dark:text-gray-600" />
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>
        </View>
    );
}
