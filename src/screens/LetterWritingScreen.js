import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Animated, KeyboardAvoidingView, Platform, ScrollView, Alert
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export default function LetterWritingScreen({ route, navigation }) {
  const { letterType } = route.params || { letterType: 'Unknown' };
  const [letter, setLetter] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const isDeleteAfterWrite = letterType !== 'Unknown';
  const { setLetters } = useApp();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  const getPrompt = () => {
    switch (letterType) {
      case 'GOD': return 'Dear God, I want to tell you something I have never said aloud...';
      case 'Future Self': return 'Dear future me, I hope you remember the day you decided to keep going...';
      case 'Past Self': return 'Dear younger me, if only I could have told you then...';
      case 'Someone I Miss': return 'I think about you every time I see...';
      case 'Someone in Heaven': return 'I know you are watching over me. I wanted you to know...';
      case 'Unknown': return 'Dear Sister, I want you to know that you are not alone...';
      default: return 'Write from your heart...';
    }
  };

  const handleSend = () => {
    if (!letter.trim()) return;
    if (isDeleteAfterWrite) {
      Alert.alert(
        'Let It Go 🌸',
        'Your letter has been released to the universe. It is gone — just like you needed it to be. You are braver than you know.',
        [{ text: 'Thank you ✨', onPress: () => navigation.goBack() }]
      );
    } else {
      setLetters(previous => [...previous, { id: Date.now().toString(), body: letter.trim(), createdAt: new Date().toISOString() }]);
      Alert.alert(
        'Letter Saved 💌',
        'Your letter will be anonymously shared with a sister on the last day of this month. They will feel your love.',
        [{ text: 'Beautiful', onPress: () => navigation.goBack() }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isDeleteAfterWrite ? `Letter to ${letterType}` : 'Letter to the Unknown'}
        </Text>
        <TouchableOpacity onPress={handleSend}>
          <Text style={styles.sendText}>{isDeleteAfterWrite ? 'Release' : 'Send'}</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView style={styles.paperScroll}>
            <View style={styles.paper}>
              {isDeleteAfterWrite && (
                <View style={styles.deleteBadge}>
                  <Ionicons name="eye-off-outline" size={14} color={colors.white} />
                  <Text style={styles.deleteBadgeText}>Deleted after release — no one will read this</Text>
                </View>
              )}
              <Text style={styles.greeting}>
                {letterType === 'Unknown' ? 'Dear Sister,' : `Dear ${letterType},`}
              </Text>
              <TextInput
                style={styles.letterInput}
                placeholder={getPrompt()}
                placeholderTextColor="#C9B8D0"
                value={letter}
                onChangeText={setLetter}
                multiline
                autoFocus
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF5FD' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.textPrimary },
  sendText: { fontSize: 16, color: colors.accent, fontWeight: 'bold' },
  content: { flex: 1, padding: 20 },
  paperScroll: { flex: 1 },
  paper: {
    backgroundColor: colors.white,
    borderRadius: 15, padding: 25, minHeight: 500,
    shadowColor: '#C9B8D0',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15, shadowRadius: 15, elevation: 4,
  },
  deleteBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.secondary, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 5,
    alignSelf: 'flex-start', marginBottom: 20,
  },
  deleteBadgeText: { color: colors.white, fontSize: 11, marginLeft: 5 },
  greeting: {
    fontSize: 20, fontWeight: '600',
    color: colors.textPrimary, marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  letterInput: {
    fontSize: 16, color: colors.textPrimary,
    lineHeight: 28, minHeight: 350,
  },
});
