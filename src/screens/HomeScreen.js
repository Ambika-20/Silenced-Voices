import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, Easing, Platform, Dimensions
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const FLOATING_ICONS = ['flower-outline', 'heart-outline', 'star-outline', 'rose-outline', 'leaf-outline'];

function FloatingIcon({ name, style }) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -12, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[style, { transform: [{ translateY: floatAnim }] }]}>
      <Ionicons name={name} size={22} color="rgba(232,197,229,0.6)" />
    </Animated.View>
  );
}

export default function HomeScreen({ route, navigation }) {
  const { userId } = route.params || { userId: 'Anonymous Sister' };
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const AFFIRMATIONS = [
    "✨ \"You are not behind. You are not broken. You are a woman finding her way — and that is enough.\"",
    "✨ \"Your voice matters. Your story matters. You matter.\"",
    "✨ \"Healing is not linear, but every step forward is a victory.\"",
    "✨ \"You carry so much strength in your softness.\"",
    "✨ \"Take a deep breath. You are safe here.\"",
  ];
  
  const [affirmation, setAffirmation] = useState(AFFIRMATIONS[0]);

  useEffect(() => {
    setAffirmation(AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const CARDS = [
    { screen: 'StorySharing', title: 'Story Sharing', desc: 'Read and share anonymous stories from sisters worldwide.', icon: 'book-outline', bg: '#FBE4F0' },
    { screen: 'SisterhoodSpace', title: 'Sisterhood Space', desc: 'Soft voice rooms for healing, connection, and belonging.', icon: 'people-outline', bg: '#EAD3E8' },
    { screen: 'LearnWithLove', title: 'Learn with Love', desc: 'Self-defense, rights, psychology — all in one safe place.', icon: 'library-outline', bg: '#D4B2D8' },
    { screen: 'EmotionalSanctuary', title: 'Emotional Sanctuary', desc: 'Letters to the universe. Let go. Breathe. Heal.', icon: 'mail-open-outline', bg: '#F1A7C3', light: true },
    { screen: 'LoveFromSisters', title: 'Love From Sisters', desc: 'A mutual aid letterbox — give and receive love.', icon: 'gift-outline', bg: '#C5A8C8', light: true },
  ];

  const handleBack = () => {
    if (Platform.OS === 'web' && window.history && window.history.length > 1) {
      window.history.back();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Floating decorations */}
      {FLOATING_ICONS.map((name, i) => (
        <FloatingIcon
          key={i}
          name={name}
          style={{
            position: 'absolute',
            top: 60 + i * 80,
            left: i % 2 === 0 ? 10 : width - 40,
          }}
        />
      ))}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View style={[styles.headerSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.headerTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TouchableOpacity
                style={styles.emergencyBtn}
                onPress={handleBack}
              >
                <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
              <View>
                <Text style={styles.welcomeText}>Welcome back,</Text>
                <Text style={styles.userId}>{userId} 🌸</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity
                style={[styles.emergencyBtn, { marginRight: 10 }]}
                onPress={() => navigation.navigate('Settings')}
              >
                <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
              {/* Emergency disguised as calculator */}
              <TouchableOpacity
                style={styles.emergencyBtn}
                onPress={() => navigation.navigate('EmergencySupport')}
              >
                <Ionicons name="calculator-outline" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.tagline}>
            A world where your voice matters.{'\n'}A sisterhood of silent warriors. 💜
          </Text>
        </Animated.View>

        {/* Daily affirmation */}
        <Animated.View style={[styles.affirmationCard, { opacity: fadeAnim }]}>
          <Text style={styles.affirmationText}>
            {affirmation}
          </Text>
        </Animated.View>

        {/* Cards */}
        {CARDS.map((card, i) => (
          <Animated.View
            key={card.screen}
            style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          >
            <TouchableOpacity
              style={[styles.card, { backgroundColor: card.bg }]}
              onPress={() => navigation.navigate(card.screen)}
              activeOpacity={0.85}
            >
              <View style={styles.cardInner}>
                <Ionicons name={card.icon} size={34} color={card.light ? colors.white : colors.textPrimary} />
                <View style={styles.cardText}>
                  <Text style={[styles.cardTitle, card.light && { color: colors.white }]}>{card.title}</Text>
                  <Text style={[styles.cardDesc, card.light && { color: '#f0e8f5' }]}>{card.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={card.light ? 'rgba(255,255,255,0.7)' : colors.textSecondary} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}

        <Text style={styles.footer}>
          🌺 Silenced Voices — Built on Love, Privacy & Healing
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerSection: { marginBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  welcomeText: { fontSize: 16, color: colors.textSecondary, fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  userId: { fontSize: 26, fontWeight: '700', color: colors.textPrimary },
  emergencyBtn: {
    backgroundColor: colors.white, padding: 10, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  tagline: {
    fontSize: 14, color: colors.textSecondary,
    fontStyle: 'italic', lineHeight: 22,
  },
  affirmationCard: {
    backgroundColor: colors.primary, borderRadius: 18,
    padding: 18, marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 4,
  },
  affirmationText: {
    color: colors.textPrimary, fontSize: 14,
    lineHeight: 22, fontStyle: 'italic', textAlign: 'center',
  },
  card: {
    borderRadius: 18, padding: 18, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardInner: { flexDirection: 'row', alignItems: 'center' },
  cardText: { flex: 1, marginLeft: 14, marginRight: 10 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  cardDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  footer: {
    textAlign: 'center', color: colors.textSecondary,
    fontSize: 12, marginTop: 20,
  },
});
