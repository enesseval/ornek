import { useOnboardingStore } from '@/store/onboarding-store';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Brain, Briefcase, CheckCircle2, ChevronLeft, Circle, Clapperboard, Gamepad2, GraduationCap, Music, Palette, Plane, Terminal, Users } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const personas = [
    { id: 'traveler', title: 'Gezgin', desc: 'Dünyayı keşfet', icon: Plane, color: '#007AFF' },
    { id: 'developer', title: 'Yazılımcı', desc: 'Kodlama terimleri', icon: Terminal, color: '#5856D6' },
    { id: 'student', title: 'Öğrenci', desc: 'Akademik başarı', icon: GraduationCap, color: '#FF9500' },
    { id: 'business', title: 'İş Dünyası', desc: 'Profesyonel', icon: Briefcase, color: '#AF52DE' },
    { id: 'movie', title: 'Film Tutkunu', desc: 'Sinema & Sanat', icon: Clapperboard, color: '#FF2D55' },
    { id: 'gamer', title: 'Oyuncu', desc: 'Oyun kültürü', icon: Gamepad2, color: '#34C759' },
    { id: 'music', title: 'Müziksever', desc: 'Ritim ve Şarkılar', icon: Music, color: '#FF3B30' },
    { id: 'art', title: 'Sanatsever', desc: 'Yaratıcılık', icon: Palette, color: '#FF2D55' },
    { id: 'social', title: 'Sosyal', desc: 'İletişim Kur', icon: Users, color: '#30B0C7' },
    { id: 'general', title: 'Genel', desc: 'Her şeyi keşfet', icon: Brain, color: '#5AC8FA', fullWidth: true },
];

export default function PersonaSelectionScreen() {
    const router = useRouter();
    const { setInterests, setUserPersona } = useOnboardingStore(); // Added setUserPersona
    const [selected, setSelected] = useState<string[]>([]);

    const toggleSelection = (id: string) => {
        if (id === 'general') {
            setSelected(selected.includes('general') ? [] : ['general']);
            return;
        }

        // If general was selected, remove it
        let newSelected = selected.filter(s => s !== 'general');

        if (newSelected.includes(id)) {
            newSelected = newSelected.filter(s => s !== id);
        } else {
            newSelected.push(id);
        }
        setSelected(newSelected);
    };

    const handleContinue = () => {
        if (selected.length === 0) return;
        setInterests(selected);

        // Infer Persona (Simple logic: first selection dictates persona for now)
        // In a real app, this might be a weighted calculation
        const mainInterest = selected[0];
        let derivedPersona: 'Professional' | 'Traveler' | 'Student' | 'General' = 'General';

        if (mainInterest === 'business') derivedPersona = 'Professional';
        if (mainInterest === 'traveler') derivedPersona = 'Traveler';
        if (mainInterest === 'student') derivedPersona = 'Student';
        if (mainInterest === 'developer') derivedPersona = 'Professional';

        setUserPersona(derivedPersona);
        console.log(`[PersonaScreen] Selected: ${selected.join(', ')} -> Persona: ${derivedPersona}`);

        // Navigate to next screen (User Info)
        router.push('/onboarding/user-info');
    };

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <StatusBar style="auto" />

            {/* Header */}
            <View className="flex-row items-center justify-between px-6 pt-12 pb-4 z-10">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-full bg-surface-dark border border-gray-200 dark:border-white/10 shadow-sm pr-[2px]"
                >
                    <ChevronLeft size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Progress Bar */}
            <View className="px-8 pb-6">
                <View className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <View className="h-full bg-primary rounded-full w-[50%]" />
                </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView
                className="flex-1 px-6"
                contentContainerStyle={{ paddingBottom: 140 }}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View entering={FadeInDown.duration(600).springify()}>
                    <View className="items-center mb-8">
                        <View className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white to-gray-50 dark:from-surface-dark dark:to-black shadow-sm items-center justify-center mb-6">
                            <Text style={{ fontSize: 32 }}>🧔</Text>
                        </View>
                        <Text className="text-[30px] font-bold text-center text-text-light dark:text-white mb-3 font-display">
                            İlgi alanlarınızı seçin
                        </Text>
                        <Text className="text-[16px] text-center text-text-muted-light dark:text-text-muted-dark leading-relaxed max-w-xs">
                            Birden fazla seçebilirsiniz.
                        </Text>
                    </View>

                    <View className="flex-row flex-wrap justify-between gap-y-4">
                        {personas.map((persona) => {
                            const isSelected = selected.includes(persona.id);
                            const Icon = persona.icon;

                            return (
                                <TouchableOpacity
                                    key={persona.id}
                                    onPress={() => toggleSelection(persona.id)}
                                    className={`
                                        p-5 rounded-[28px] border transition-all duration-300
                                        ${persona.fullWidth ? 'w-full flex-row items-center' : 'w-[48%] h-[170px] flex-col justify-between'}
                                        ${isSelected
                                            ? 'bg-primary border-primary shadow-lg shadow-primary/30'
                                            : 'bg-white dark:bg-surface-dark border-transparent shadow-sm'
                                        }
                                    `}
                                >
                                    <View className={`${persona.fullWidth ? 'mr-4' : 'flex-row justify-between w-full'}`}>
                                        <View className={`w-11 h-11 rounded-2xl items-center justify-center ${isSelected ? 'bg-white/20' : 'bg-gray-50 dark:bg-white/10'}`}>
                                            <Icon size={24} color={isSelected ? 'white' : '#1C1C1E'} />
                                        </View>
                                        {!persona.fullWidth && isSelected && (
                                            <CheckCircle2 size={24} color="white" />
                                        )}
                                        {!persona.fullWidth && !isSelected && (
                                            <Circle size={24} color="#E5E7EB" />
                                        )}
                                    </View>

                                    <View>
                                        <Text className={`text-[17px] font-bold ${isSelected ? 'text-white' : 'text-text-light dark:text-white'}`}>
                                            {persona.title}
                                        </Text>
                                        <Text className={`text-[13px] font-medium mt-0.5 ${isSelected ? 'text-white/90' : 'text-text-muted-light dark:text-text-muted-dark'}`}>
                                            {persona.desc}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </Animated.View>
            </ScrollView>

            {/* Footer */}
            <View className="absolute bottom-0 left-0 right-0 p-6 pt-6 bg-background-light dark:bg-background-dark border-t border-gray-100 dark:border-white/5">
                <TouchableOpacity
                    onPress={handleContinue}
                    disabled={selected.length === 0}
                    className={`w-full h-16 rounded-[24px] items-center justify-center shadow-lg transition-all ${selected.length > 0
                        ? 'bg-primary shadow-primary/30 active:scale-[0.98]'
                        : 'bg-gray-200 dark:bg-gray-800 opacity-70'
                        }`}
                >
                    <Text className={`text-[17px] font-bold ${selected.length > 0 ? 'text-white' : 'text-gray-400'}`}>
                        Devam et
                    </Text>
                </TouchableOpacity>
            </View>

        </View>
    );
}
