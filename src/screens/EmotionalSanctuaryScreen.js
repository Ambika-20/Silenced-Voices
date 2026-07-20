import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated, Platform
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const LETTER_TYPES = [
  { key: 'GOD', label: 'GOD', icon: 'sunny-outline', color: '#F9E4B7' },
  { key: 'Future Self', label: 'Future Self', icon: 'telescope-outline', color: '#D4ECD4' },
  { key: 'Past Self', label: 'Past Self', icon: 'time-outline', color: '#D4B2D8' },
  { key: 'Someone I Miss', label: 'Someone I Miss', icon: 'heart-outline', color: '#F1A7C3' },
  { key: 'Someone in Heaven', label: 'Someone in Heaven', icon: 'star-outline', color: '#C5D5E8' },
  { key: 'Anyone in My Heart', label: 'Anyone in My Heart', icon: 'rose-outline', color: '#EAD3E8' },
];

export default function EmotionalSanctuaryScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Emotional Sanctuary</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.intro}>
          A sacred space to let go, cry, laugh, forgive, or confess.
          Your secrets are safe with the universe. 🌸
        </Text>

        {/* Letter to Unknown */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="mail-outline" size={22} color={colors.secondary} />
            <Text style={styles.sectionTitle}> Letter to the Unknown</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Write anonymously on any day. On the last day of the month, your letter is gently shuffled and delivered to a random sister. No replies, just love.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('LetterWriting', { letterType: 'Unknown' })}
          >
            <Text style={styles.primaryBtnText}>✍️  Write a Letter</Text>
          </TouchableOpacity>
        </View>

        {/* Letters to Let Go */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="flame-outline" size={22} color={colors.accent} />
            <Text style={styles.sectionTitle}> Release & Let Go</Text>
          </View>
          <Text style={styles.sectionDesc}>
            These letters are never saved. Write it, feel it, release it. The moment you press "Release" — it's gone forever, like a whisper to the wind.
          </Text>

          <View style={styles.letterGrid}>
            {LETTER_TYPES.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.letterCard, { backgroundColor: item.color }]}
                onPress={() => navigation.navigate('LetterWriting', { letterType: item.key })}
              >
                <Ionicons name={item.icon} size={26} color={colors.textPrimary} />
                <Text style={styles.letterCardLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Final Tagline */}
        <View style={styles.taglineBox}>
          <Text style={styles.taglineText}>
            This is Silenced Voices. A digital sisterhood built on love, privacy, healing, and purpose. You're not alone anymore. 💜
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '600', color: colors.textPrimary },
  scrollContent: { padding: 20, paddingBottom: 40 },
  intro: {
    fontSize: 16, color: colors.textSecondary, fontStyle: 'italic',
    textAlign: 'center', marginBottom: 25, lineHeight: 26,
  },
  section: {
    backgroundColor: colors.white, padding: 20,
    borderRadius: 18, marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 3,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  sectionDesc: {
    fontSize: 14, color: colors.textSecondary,
    marginBottom: 20, lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: colors.accent, paddingVertical: 13,
    borderRadius: 25, alignItems: 'center',
  },
  primaryBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },
  letterGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
  },
  letterCard: {
    width: '47%', padding: 18, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  letterCardLabel: {
    marginTop: 8, fontWeight: '600',
    color: colors.textPrimary, textAlign: 'center', fontSize: 13,
  },
  taglineBox: {
    marginTop: 15, padding: 20, alignItems: 'center',
    backgroundColor: '#F3E5F5', borderRadius: 15,
  },
  taglineText: {
    fontSize: 15, color: colors.primary, fontWeight: '600',
    textAlign: 'center', lineHeight: 24, fontStyle: 'italic'
  }
});
