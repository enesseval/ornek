import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, ChevronLeft, UserCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const AGE_RANGES = [
    '12-18',
    '18-24',
    '25-34',
    '35-44',
    '45-54',
    '55+',
    'Belirtmek istemiyorum'
];

const GENDERS = [
    { id: 'male', label: 'Erkek' },
    { id: 'female', label: 'Kadın' },
    { id: 'other', label: 'Belirtmek istemiyorum' }
];

export default function UserInfoScreen() {
    const router = useRouter();
    const { setName, setAge, setGender, completeOnboarding } = useOnboardingStore();

    const [name, setNameInput] = useState('');
    const [selectedAge, setSelectedAge] = useState<string | null>(null);
    const [selectedGender, setSelectedGender] = useState<string | null>(null);

    const handleContinue = () => {
        if (!name.trim() || !selectedAge || !selectedGender) return;

        setName(name.trim());
        setAge(selectedAge);
        setGender(selectedGender);
        completeOnboarding();

        // Finish onboarding and go to success screen
        router.push('/onboarding/success');
        // router.push('/(tabs)');
    };

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View className="flex-1">
                    {/* Header */}
                    <View className="px-6 pt-12 pb-2 z-10">
                        <View className="flex-row items-center justify-between mb-5">
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="w-10 h-10 items-center justify-center rounded-full bg-surface-dark border border-gray-200 dark:border-white/10 shadow-sm pr-[2px]"
                            >
                                <ChevronLeft size={24} color="white" />
                            </TouchableOpacity>
                        </View>

                        {/* Progress Bar - Last Step (100%) */}
                        <View className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                            <View className="h-full bg-primary rounded-full w-full" />
                        </View>
                    </View>

                    {/* Main Content */}
                    <Animated.View entering={FadeInDown.duration(600).springify()} className="flex-1 px-6 pt-6">

                        {/* Title Section */}
                        <View className="mb-6">
                            <View className="w-14 h-14 items-center justify-center rounded-2xl bg-white dark:bg-surface-dark shadow-sm mb-6 rotate-[3deg]">
                                <UserCircle size={32} color="#4F46E5" />
                            </View>
                            <Text className="text-text-light dark:text-white text-[32px] font-bold leading-[1.1] mb-3 font-display">
                                Sizi tanıyalım
                            </Text>
                            <Text className="text-text-muted-light dark:text-text-muted-dark text-[17px] font-normal leading-relaxed">
                                Deneyiminizi kişiselleştirmek için birkaç bilgiye ihtiyacımız var.
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View className="space-y-6">

                            {/* Name Input */}
                            <View>
                                <Text className="text-xs py-2 font-bold uppercase tracking-wide text-text-muted-light dark:text-text-muted-dark ml-1 font-display">
                                    Adınız
                                </Text>
                                <TextInput
                                    className="w-full h-[56px] bg-white dark:bg-surface-dark rounded-2xl px-5 text-[17px] text-text-light dark:text-white border border-transparent focus:border-primary/50 shadow-sm"
                                    placeholder="Adınızı girin"
                                    placeholderTextColor="#9CA3AF"
                                    value={name}
                                    onChangeText={setNameInput}
                                    autoCorrect={false}
                                />
                            </View>

                            {/* Gender Selection */}
                            <View>
                                <Text className="text-xs py-2 font-bold uppercase tracking-wide text-text-muted-light dark:text-text-muted-dark ml-1 font-display">
                                    Cinsiyet
                                </Text>
                                <View className="flex-row gap-3">
                                    {GENDERS.map((gender) => {
                                        const isSelected = selectedGender === gender.id;
                                        return (
                                            <TouchableOpacity
                                                key={gender.id}
                                                onPress={() => setSelectedGender(gender.id)}
                                                className={`flex-1 py-3 rounded-2xl border items-center justify-center transition-all ${isSelected
                                                    ? 'bg-primary border-primary'
                                                    : 'bg-white dark:bg-surface-dark border-transparent'
                                                    }`}
                                            >
                                                <Text className={`font-semibold text-center ${isSelected ? 'text-white' : 'text-text-light dark:text-white'}`}>
                                                    {gender.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            {/* Age Selection */}
                            <View>
                                <Text className="text-xs py-2 font-bold uppercase tracking-wide text-text-muted-light dark:text-text-muted-dark ml-1 font-display">
                                    Yaş Aralığınız
                                </Text>
                                <View className="flex-row flex-wrap gap-2.5">
                                    {AGE_RANGES.map((age) => {
                                        const isSelected = selectedAge === age;
                                        return (
                                            <TouchableOpacity
                                                key={age}
                                                onPress={() => setSelectedAge(age)}
                                                className={`px-4 py-2.5 rounded-2xl border transition-all ${isSelected
                                                    ? 'bg-primary border-primary'
                                                    : 'bg-white dark:bg-surface-dark border-transparent'
                                                    }`}
                                            >
                                                <Text className={`font-medium ${isSelected ? 'text-white' : 'text-text-light dark:text-white'}`}>
                                                    {age}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                        </View>

                    </Animated.View>

                    {/* Footer Button */}
                    <View className="px-6 pb-12 pt-4">
                        <TouchableOpacity
                            onPress={handleContinue}
                            disabled={!name.trim() || !selectedAge || !selectedGender}
                            className={`w-full h-[60px] rounded-[24px] flex-row items-center justify-center shadow-lg transition-all ${name.trim() && selectedAge && selectedGender
                                ? 'bg-primary active:scale-[0.98] shadow-primary/30'
                                : 'bg-gray-200 dark:bg-gray-800 opacity-70'
                                }`}
                        >
                            <Text className={`text-[17px] font-bold mr-2 font-display ${name.trim() && selectedAge && selectedGender ? 'text-white' : 'text-gray-400'}`}>
                                Hemen Başla
                            </Text>
                            {name.trim() && selectedAge && selectedGender && <ArrowRight size={20} color="white" strokeWidth={2.5} />}
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
}
