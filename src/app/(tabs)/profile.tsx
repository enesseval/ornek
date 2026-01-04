import { useOnboardingStore } from '@/store/onboarding-store';
import { useQuizStore } from '@/store/quiz-store';
import { useWordStore } from '@/store/word-store';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Camera, Check, ChevronLeft, ChevronRight, LogOut, User } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useState } from 'react';
import { Alert, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GENDERS = [
    { id: 'male', label: 'Erkek' },
    { id: 'female', label: 'Kadın' },
    { id: 'other', label: 'Belirtmek istemiyorum' }
];

const AGE_RANGES = [
    '12-18', '18-24', '25-34', '35-44', '45-54', '55+', 'Belirtmek istemiyorum'
];

const LEVELS = [
    { code: 'A1', label: 'Başlangıç (A1-A2)' },
    { code: 'B1', label: 'Orta (B1-B2)' },
    { code: 'C1', label: 'İleri (C1-C2)' },
    { code: 'UNSURE', label: 'Emin Değilim' },
];

const INTERESTS_OPTIONS = [
    { id: 'traveler', title: 'Gezgin' },
    { id: 'developer', title: 'Yazılımcı' },
    { id: 'student', title: 'Öğrenci' },
    { id: 'business', title: 'İş Dünyası' },
    { id: 'movie', title: 'Film Tutkunu' },
    { id: 'gamer', title: 'Oyuncu' },
    { id: 'music', title: 'Müziksever' },
    { id: 'art', title: 'Sanatsever' },
    { id: 'social', title: 'Sosyal' },
    { id: 'general', title: 'Genel' },
];

export default function ProfileScreen() {
    const router = useRouter();
    const {
        name, level, gender, age, interests, profileImage,
        reset, setName, setGender, setAge, setLevel, setInterests, setProfileImage
    } = useOnboardingStore();
    const clearWords = useWordStore(state => state.clearWords);
    const clearQuiz = useQuizStore(state => state.clearQuiz);

    const { colorScheme, setColorScheme } = useColorScheme();

    const [isEditModalVisible, setIsEditModalVisible] = useState(false);

    // Edit State
    const [editName, setEditName] = useState(name);
    const [editGender, setEditGender] = useState(gender);
    const [editAge, setEditAge] = useState(age);
    const [editLevel, setEditLevel] = useState<any>(level);
    const [editInterests, setEditInterests] = useState<string[]>(interests || []);
    const [editImage, setEditImage] = useState<string | null>(profileImage);

    const handleReset = () => {
        Alert.alert(
            "İlerlemeyi Sıfırla",
            "Tüm verileriniz silinecek ve başlangıç ekranına döneceksiniz. Emin misiniz?",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Sıfırla",
                    style: "destructive",
                    onPress: () => {
                        reset();
                        clearWords();
                        clearQuiz();
                        router.replace('/onboarding/welcome');
                    }
                }
            ]
        );
    };

    const handleSaveProfile = () => {
        if (!editName.trim()) return;
        setName(editName.trim());
        setGender(editGender);
        setAge(editAge);
        setLevel(editLevel);
        setInterests(editInterests);
        setProfileImage(editImage);
        setIsEditModalVisible(false);
    };

    const openEditModal = () => {
        setEditName(name);
        setEditGender(gender);
        setEditAge(age);
        setEditLevel(level);
        setEditInterests(interests || []);
        setEditImage(profileImage);
        setIsEditModalVisible(true);
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            setEditImage(result.assets[0].uri);
        }
    };

    const toggleInterest = (id: string) => {
        if (editInterests.includes(id)) {
            setEditInterests(editInterests.filter(i => i !== id));
        } else {
            setEditInterests([...editInterests, id]);
        }
    };

    // Helper to get image source
    const getProfileImageSource = (imgUri: string | null, genderVal: string) => {
        if (imgUri) return { uri: imgUri };
        if (genderVal === 'female') return require('../../../assets/girl.png');
        if (genderVal === 'male') return require('../../../assets/boy.png');
        return require('../../../assets/boy.png');
    };

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Top Bar */}
            <SafeAreaView edges={['top']} className="bg-background-light/80 dark:bg-background-dark/80 z-50">
                <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200/50 dark:border-gray-800/50">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-white dark:bg-[#1C1C1E] border border-gray-200 dark:border-white/10 shadow-sm"
                    >
                        <ChevronLeft size={24} color="#4F46E5" />
                    </TouchableOpacity>

                    <Text className="text-[17px] font-bold text-text-light dark:text-white">Profil</Text>
                    <View className="w-10" />
                </View>
            </SafeAreaView>

            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View className="items-center py-8 px-4">
                    <View className="relative mb-4">
                        <View className="h-28 w-28 rounded-full border-[4px] border-white dark:border-[#1C1C1E] shadow-sm overflow-hidden bg-gray-200">
                            <Image
                                source={getProfileImageSource(profileImage, gender)}
                                className="w-full h-full"
                            />
                        </View>
                    </View>

                    <Text className="text-[24px] font-bold text-text-light dark:text-white mb-1">
                        {name || 'Misafir Kullanıcı'}
                    </Text>
                    <Text className="text-[15px] text-text-muted-light dark:text-text-muted-dark font-medium">
                        {level ? `${level} Seviye` : 'Seviye Belirlenmedi'}
                    </Text>
                </View>

                {/* Stats Grid */}
                <View className="px-4 mb-4">
                    <Text className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider mb-3 ml-1">
                        İlerleme Durumu
                    </Text>
                    <View className="flex-row gap-3">
                        <View className="flex-1 bg-white dark:bg-[#1C1C1E] p-4 rounded-[20px] shadow-sm border border-gray-100 dark:border-white/5 h-32 justify-between">
                            <View className="flex-row items-center gap-2">
                                <View className="bg-primary/10 p-1.5 rounded-lg">
                                    <View className="w-4 h-4 rounded-sm bg-primary/40" />
                                </View>
                                <Text className="text-[12px] font-medium text-text-muted-light dark:text-text-muted-dark">Öğrenilen</Text>
                            </View>
                            <View>
                                <Text className="text-[24px] font-bold text-text-light dark:text-white">1,204</Text>
                                <Text className="text-[12px] text-green-500 font-medium">+12 bu hafta</Text>
                            </View>
                        </View>

                        <View className="flex-1 bg-white dark:bg-[#1C1C1E] p-4 rounded-[20px] shadow-sm border border-gray-100 dark:border-white/5 h-32 justify-between">
                            <View className="flex-row items-center gap-2">
                                <View className="bg-orange-100 dark:bg-orange-500/20 p-1.5 rounded-lg">
                                    <View className="w-4 h-4 rounded-sm bg-orange-500/40" />
                                </View>
                                <Text className="text-[12px] font-medium text-text-muted-light dark:text-text-muted-dark">Seri</Text>
                            </View>
                            <View>
                                <Text className="text-[24px] font-bold text-text-light dark:text-white">12 Gün</Text>
                                <Text className="text-[12px] text-text-muted-light dark:text-text-muted-dark font-medium">Rekor: 24</Text>
                            </View>
                        </View>
                    </View>
                </View>


                {/* Appearance Section */}
                <View className="px-4 mb-4">
                    <Text className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider mb-2 ml-1">
                        Görünüm
                    </Text>
                    <View className="bg-white dark:bg-[#1C1C1E] rounded-[20px] p-2 border border-gray-100 dark:border-white/5 flex-row">
                        {/* Light Option */}
                        <TouchableOpacity
                            onPress={() => setColorScheme('light')}
                            className={`flex-1 py-2.5 rounded-xl items-center justify-center ${colorScheme === 'light' ? 'bg-gray-100 dark:bg-white/10' : ''}`}
                        >
                            <Text className={`font-medium ${colorScheme === 'light' ? 'text-primary' : 'text-gray-500 dark:text-gray-400'}`}>Aydınlık</Text>
                        </TouchableOpacity>

                        {/* Dark Option */}
                        <TouchableOpacity
                            onPress={() => setColorScheme('dark')}
                            className={`flex-1 py-2.5 rounded-xl items-center justify-center ${colorScheme === 'dark' ? 'bg-gray-100 dark:bg-white/10' : ''}`}
                        >
                            <Text className={`font-medium ${colorScheme === 'dark' ? 'text-primary' : 'text-gray-500 dark:text-gray-400'}`}>Karanlık</Text>
                        </TouchableOpacity>

                        {/* System Option */}
                        <TouchableOpacity
                            onPress={() => setColorScheme('system')}
                            className={`flex-1 py-2.5 rounded-xl items-center justify-center ${(colorScheme as any) === 'system' ? 'bg-gray-100 dark:bg-white/10' : ''}`}
                        >
                            <Text className={`font-medium ${(colorScheme as any) === 'system' ? 'text-primary' : 'text-gray-500 dark:text-gray-400'}`}>Sistem</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Edit Profile Section */}
                <View className="px-4 mb-4">
                    <Text className="text-[12px] font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider mb-2 ml-1">
                        Hesap
                    </Text>
                    <View className="bg-white dark:bg-[#1C1C1E] rounded-[20px] overflow-hidden border border-gray-100 dark:border-white/5">
                        <TouchableOpacity
                            onPress={openEditModal}
                            className="flex-row items-center justify-between p-4 active:bg-gray-50 dark:active:bg-white/5 border-b border-gray-100 dark:border-white/5"
                        >
                            <View className="flex-row items-center gap-3">
                                <View className="bg-gray-100 dark:bg-white/10 p-1.5 rounded-md">
                                    <User size={18} color="#4B5563" className="dark:text-gray-300" />
                                </View>
                                <Text className="text-[16px] font-medium text-text-light dark:text-white">Profili Düzenle</Text>
                            </View>
                            <ChevronRight size={20} color="#D1D5DB" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Reset Button */}
                <View className="px-4 mb-8">
                    <TouchableOpacity
                        onPress={handleReset}
                        className="w-full bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 border border-gray-100 dark:border-white/5 flex-row items-center justify-center gap-2 active:bg-red-50 dark:active:bg-red-900/10"
                    >
                        <LogOut size={20} color="#EF4444" />
                        <Text className="text-red-500 font-bold text-[15px]">
                            İlerlemeyi Sıfırla
                        </Text>
                    </TouchableOpacity>
                    <Text className="text-center text-[11px] text-gray-400 mt-4">
                        Versiyon 1.0.0 (Build 1)
                    </Text>
                    <TouchableOpacity onPress={() => router.push('/dev/db-viewer')} className="mt-4 active:opacity-50">
                        <Text className="text-center text-[10px] text-gray-300 dark:text-gray-700">Geliştirici Araçları</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                visible={isEditModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <View className="flex-1 bg-background-light dark:bg-background-dark">
                    <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                        <TouchableOpacity onPress={() => setIsEditModalVisible(false)} className="p-2">
                            <Text className="text-primary text-[17px]">Vazgeç</Text>
                        </TouchableOpacity>
                        <Text className="font-bold text-[17px] text-text-light dark:text-white">Profili Düzenle</Text>
                        <TouchableOpacity onPress={handleSaveProfile} className="p-2">
                            <Text className="text-primary font-bold text-[17px]">Kaydet</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="flex-1" contentContainerStyle={{ padding: 24, paddingBottom: 100 }}>
                        {/* Avatar Picker */}
                        <View className="items-center mb-8">
                            <TouchableOpacity onPress={pickImage} className="relative">
                                <View className="h-28 w-28 rounded-full border-[4px] border-white dark:border-[#1C1C1E] shadow-sm overflow-hidden bg-gray-200">
                                    <Image
                                        source={getProfileImageSource(editImage, editGender)}
                                        className="w-full h-full"
                                    />
                                </View>
                                <View className="absolute bottom-0 right-0 bg-primary p-2.5 rounded-full border-[3px] border-white dark:border-[#1C1C1E]">
                                    <Camera size={16} color="white" />
                                </View>
                            </TouchableOpacity>
                            <Text className="text-primary font-medium mt-3">Fotoğrafı Değiştir</Text>
                        </View>

                        <View className="space-y-6">
                            {/* Name */}
                            <View>
                                <Text className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 ml-1">Adınız</Text>
                                <TextInput
                                    value={editName}
                                    onChangeText={setEditName}
                                    className="bg-white dark:bg-[#1C1C1E] px-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-800 text-base text-text-light dark:text-white"
                                />
                            </View>

                            {/* Gender */}
                            <View>
                                <Text className="text-xs font-bold uppercase tracking-wide text-gray-500 my-2 ml-1">Cinsiyet</Text>
                                <View className="flex-row gap-2">
                                    {GENDERS.map((g) => (
                                        <TouchableOpacity
                                            key={g.id}
                                            onPress={() => setEditGender(g.id)}
                                            className={`flex-1 py-3 px-2 rounded-xl border items-center justify-center ${editGender === g.id
                                                ? 'bg-primary border-primary'
                                                : 'bg-white dark:bg-[#1C1C1E] border-gray-200 dark:border-gray-800'
                                                }`}
                                        >
                                            <Text className={`font-medium text-center ${editGender === g.id ? 'text-white' : 'text-gray-900 dark:text-white'
                                                }`}>
                                                {g.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Age */}
                            <View>
                                <Text className="text-xs font-bold uppercase tracking-wide text-gray-500 my-2 ml-1">Yaş Aralığı</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                                    {AGE_RANGES.map((a) => (
                                        <TouchableOpacity
                                            key={a}
                                            onPress={() => setEditAge(a)}
                                            className={`px-4 py-2.5 rounded-xl border mx-[2px] ${editAge === a
                                                ? 'bg-primary border-primary'
                                                : 'bg-white dark:bg-[#1C1C1E] border-gray-200 dark:border-gray-800'
                                                }`}
                                        >
                                            <Text className={editAge === a ? 'text-white font-medium' : 'text-gray-900 dark:text-white'}>
                                                {a}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>

                            {/* Level */}
                            <View>
                                <Text className="text-xs font-bold uppercase tracking-wide text-gray-500 my-2 ml-1">Seviye</Text>
                                <View className="gap-2">
                                    {LEVELS.map((l) => (
                                        <TouchableOpacity
                                            key={l.code}
                                            onPress={() => setEditLevel(l.code)}
                                            className={`p-3.5 rounded-xl border flex-row items-center justify-between ${editLevel === l.code
                                                ? 'bg-primary/5 border-primary'
                                                : 'bg-white dark:bg-[#1C1C1E] border-gray-200 dark:border-gray-800'
                                                }`}
                                        >
                                            <Text className={`font-medium ${editLevel === l.code ? 'text-primary' : 'text-gray-900 dark:text-white'}`}>
                                                {l.label}
                                            </Text>
                                            {editLevel === l.code && <Check size={18} color="#4F46E5" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Interests */}
                            <View>
                                <Text className="text-xs font-bold uppercase tracking-wide text-gray-500 my-2 ml-1">İlgi Alanları</Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {INTERESTS_OPTIONS.map((int) => (
                                        <TouchableOpacity
                                            key={int.id}
                                            onPress={() => toggleInterest(int.id)}
                                            className={`px-3 py-2 rounded-full border ${editInterests.includes(int.id)
                                                ? 'bg-primary border-primary'
                                                : 'bg-white dark:bg-[#1C1C1E] border-gray-200 dark:border-gray-800'
                                                }`}
                                        >
                                            <Text className={`text-[13px] ${editInterests.includes(int.id) ? 'text-white font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {int.title}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                        </View>
                    </ScrollView>
                </View>
            </Modal>
        </View>
    );
}
