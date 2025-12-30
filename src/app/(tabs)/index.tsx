import { useOnboardingStore } from '@/store/onboarding-store';
import { useWordStore } from '@/store/word-store';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, Flag, Flame, Play, Search, Trash2 } from 'lucide-react-native';
import { Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';



export default function HomeScreen() {
    const router = useRouter();
    const { name, gender, profileImage } = useOnboardingStore();
    const { words, removeWord } = useWordStore();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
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
                    <TouchableOpacity
                        onPress={() => router.push('/(tabs)/profile')}
                        className="h-11 w-11 rounded-full overflow-hidden border-2 border-white dark:border-[#1C1C1E] shadow-sm"
                    >
                        <Image
                            source={
                                profileImage
                                    ? { uri: profileImage }
                                    : gender === 'female'
                                        ? require('../../../assets/girl.png')
                                        : gender === 'male'
                                            ? require('../../../assets/boy.png')
                                            : require('../../../assets/boy.png')
                            }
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
                <View className="mb-8">
                    <TouchableOpacity
                        disabled={words.length < 10}
                        className={`w-full h-20 rounded-[24px] relative overflow-hidden flex-row items-center px-6 shadow-lg transition-transform
                            ${words.length < 10
                                ? 'bg-gray-100 dark:bg-white/5 justify-center'
                                : 'bg-primary shadow-primary/30 active:scale-[0.98] justify-between'
                            }
                        `}
                    >
                        {words.length >= 10 ? (
                            <>
                                {/* Glow Fix */}
                                <View className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />

                                <View className="flex-row items-center gap-4">
                                    <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center border border-white/10">
                                        <Play size={24} color="white" fill="white" className="ml-1" />
                                    </View>
                                    <Text className="text-[19px] font-bold text-white tracking-tight">Quiz'e Başla</Text>
                                </View>
                                <ChevronRight size={24} color="white" className="opacity-70" />
                            </>
                        ) : (
                            <Text className="text-gray-400 dark:text-gray-500 text-[15px] font-medium text-center">
                                Quiz için {10 - words.length} kelime daha eklemelisiniz
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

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
                <View className="pb-8">
                    {words.length === 0 ? (
                        <View className="bg-white dark:bg-[#1C1C1E] rounded-[24px] p-8 items-center justify-center shadow-sm border border-gray-100 dark:border-white/5">
                            <Text className="text-gray-400 text-center">Henüz kelime eklemediniz.</Text>
                        </View>
                    ) : (
                        words.map((item, index) => (
                            <View key={item.id} className="mb-3 rounded-[20px] overflow-hidden shadow-sm bg-white dark:bg-[#1C1C1E] border border-gray-100 dark:border-white/5">
                                <Swipeable
                                    renderRightActions={(progress, dragX) => (
                                        <View className="bg-red-500 justify-center items-end pr-6 w-24 h-full">
                                            <TouchableOpacity
                                                onPress={() => {
                                                    Alert.alert(
                                                        "Kelimeyi Sil",
                                                        `"${item.text}" kelimesini silmek istediğinize emin misiniz?`,
                                                        [
                                                            { text: "Vazgeç", style: "cancel" },
                                                            { text: "Sil", style: "destructive", onPress: () => removeWord(item.id) }
                                                        ]
                                                    );
                                                }}
                                                style={{ width: '100%', height: '100%', alignItems: 'flex-end', justifyContent: 'center' }}
                                            >
                                                <Trash2 size={24} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                >
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => router.push(`/word/${item.id}`)}
                                        className="p-5 flex-row justify-between items-center bg-white dark:bg-[#1C1C1E]"
                                    >
                                        <View className="flex-1 pr-4">
                                            <View className="flex-row items-center gap-2 mb-1.5">
                                                <Text className="text-[17px] font-bold text-text-primary dark:text-white">{item.text}</Text>
                                                <View className="bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                                    <Text className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase">{item.type}</Text>
                                                </View>
                                            </View>
                                            <Text className="text-[14px] text-gray-500 dark:text-gray-400 line-clamp-1" numberOfLines={1}>{item.translation}</Text>
                                        </View>
                                        <View className="w-8 h-8 rounded-full bg-gray-50 dark:bg-white/5 items-center justify-center">
                                            <ChevronRight size={18} color="#D1D5DB" className="dark:text-gray-600" />
                                        </View>
                                    </TouchableOpacity>
                                </Swipeable>
                            </View>
                        ))
                    )}
                </View>

            </ScrollView>
        </View>
    );
}
