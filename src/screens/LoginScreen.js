import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Easing, KeyboardAvoidingView,
  Platform, Alert, Dimensions, TextInput
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

function PetalAnimation() {
  const anims = useRef([...Array(6)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    anims.forEach((anim, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 400),
          Animated.timing(anim, {
            toValue: 1, duration: 2000,
            easing: Easing.inOut(Easing.sin), useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0, duration: 2000,
            easing: Easing.inOut(Easing.sin), useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  const positions = [
    { top: 20, left: 30 }, { top: 40, left: width - 50 }, { top: 80, left: 60 },
    { top: 10, left: width / 2 }, { top: 60, left: width - 80 }, { top: 30, left: width / 3 },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {anims.map((anim, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            ...positions[i],
            opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.7] }),
            transform: [{
              translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -15] }),
            }],
            fontSize: 20,
          }}
        >
          🌸
        </Animated.Text>
      ))}
    </View>
  );
}

export default function LoginScreen({ navigation }) {
  const [mode, setMode] = useState('signup'); // 'signup' or 'login'
  const [gender, setGender] = useState(null);
  const [acceptedSafety, setAcceptedSafety] = useState(false);
  const [emotion, setEmotion] = useState(null);
  const [existingId, setExistingId] = useState('');

  const [messageVisible, setMessageVisible] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [isError, setIsError] = useState(false);
  
  const [verifying, setVerifying] = useState(false);

  const { setUser } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 900,
        easing: Easing.out(Easing.exp), useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const generateId = () => {
    const adjectives = ['Gentle', 'Brave', 'Healing', 'Quiet', 'Rising', 'Blooming', 'Radiant', 'Silent'];
    const nouns = ['Rose', 'Wave', 'Star', 'Bloom', 'River', 'Moon', 'Flame', 'Dawn'];
    return adjectives[Math.floor(Math.random() * adjectives.length)] + nouns[Math.floor(Math.random() * nouns.length)] + Math.floor(Math.random() * 9999);
  };

  const showMessage = (title, body, error = false) => {
    setMessageTitle(title);
    setMessageBody(body);
    setIsError(error);
    setMessageVisible(true);
  };

  const startVerification = () => {
    setVerifying(true);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 800, useNativeDriver: true })
      ])
    ).start();

    // Simulate backend verification delay
    setTimeout(() => {
      setVerifying(false);
      const userId = generateId();
      setUser({ id: userId, consentedAt: new Date().toISOString(), emotion });
      navigation.replace('Main', { userId });
    }, 2500);
  };

  const handleEnter = () => {
    if (mode === 'signup') {
      if (!gender) {
        showMessage('Safe Space', 'Please confirm your identity to protect the safety of our sisterhood.', true);
        return;
      }
      if (gender !== 'female') {
        showMessage('This Space Is For Her', 'Silenced Voices is a safe space built exclusively for women and girls. We appreciate your understanding.', true);
        return;
      }
      if (!acceptedSafety) {
        showMessage('One more step', 'Please agree to the community safety promise before entering.', true);
        return;
      }
      
      startVerification();
    } else {
      if (!existingId.trim()) {
        showMessage('Missing ID', 'Please enter your anonymous ID to log in.', true);
        return;
      }
      setUser({ id: existingId, consentedAt: new Date().toISOString() });
      navigation.replace('Main', { userId: existingId });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <PetalAnimation />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

          {/* Brand */}
          <View style={styles.brand}>
            <Text style={styles.flowerIcon}>🌺</Text>
            <Text style={styles.appName}>Silenced Voices</Text>
            <Text style={styles.tagline}>
              "A world where your voice matters.{'\n'}A sisterhood of silent warriors."
            </Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <View style={styles.tabs}>
              <TouchableOpacity onPress={() => setMode('signup')} style={[styles.tab, mode === 'signup' && styles.activeTab]}>
                <Text style={[styles.tabText, mode === 'signup' && styles.activeTabText]}>Join Us</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.activeTab]}>
                <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Welcome Back</Text>
              </TouchableOpacity>
            </View>

            {mode === 'signup' ? (
              <View>
                <Text style={styles.cardTitle}>Welcome, Sister</Text>
                <Text style={styles.cardSubtitle}>
                  You will receive a private anonymous ID. No real name required. You are safe here.
                </Text>

                <Text style={styles.question}>Do you identify as female?</Text>
                <View style={styles.options}>
                  {[
                    { key: 'female', label: '🌸  Yes, I identify as female', color: colors.primary },
                    { key: 'no', label: '🙏  No', color: '#F0F0F0' },
                  ].map(opt => (
                    <TouchableOpacity
                      key={opt.key}
                      style={[styles.option, gender === opt.key && { backgroundColor: opt.color, borderColor: opt.color }]}
                      onPress={() => setGender(opt.key)}
                    >
                      <Text style={[styles.optionText, gender === opt.key && opt.key === 'female' && { color: colors.white }]}>
                        {opt.label}
                      </Text>
                      {gender === opt.key && <Ionicons name="checkmark-circle" size={18} color={opt.key === 'female' ? colors.white : colors.textSecondary} />}
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.question}>What brings you here today? (Optional)</Text>
                <View style={styles.emotionOptions}>
                  {['Seeking Support', 'To Heal', 'Connection', 'To Share'].map(emo => (
                    <TouchableOpacity
                      key={emo}
                      style={[styles.emoBadge, emotion === emo && styles.emoBadgeActive]}
                      onPress={() => setEmotion(emotion === emo ? null : emo)}
                    >
                      <Text style={[styles.emoText, emotion === emo && styles.emoTextActive]}>{emo}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.safetyPromise} onPress={() => setAcceptedSafety(!acceptedSafety)} accessibilityRole="checkbox" accessibilityState={{ checked: acceptedSafety }}>
                  <Ionicons name={acceptedSafety ? 'checkbox' : 'square-outline'} size={21} color={acceptedSafety ? colors.secondary : colors.textSecondary} />
                  <Text style={styles.safetyPromiseText}>I will protect privacy, be kind, and report unsafe content.</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.loginContainer}>
                <Text style={styles.cardTitle}>Return to the Sanctuary</Text>
                <Text style={styles.cardSubtitle}>Enter your anonymous ID to reconnect with your sisters.</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. BraveRose42"
                  placeholderTextColor={colors.textSecondary}
                  value={existingId}
                  onChangeText={setExistingId}
                  autoCapitalize="none"
                />
              </View>
            )}

            <TouchableOpacity style={styles.enterBtn} onPress={handleEnter} activeOpacity={0.8}>
              <Text style={styles.enterBtnText}>
                {mode === 'signup' ? 'Enter the Sanctuary ✨' : 'Log In 🌸'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.privacyNote}>
              🔒 Anonymous · Safe · Private · AI Moderated
            </Text>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>

      {/* Message Modal */}
      {messageVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name={isError ? "warning" : "information-circle"} size={40} color={isError ? colors.error : colors.primary} />
            <Text style={styles.modalTitle}>{messageTitle}</Text>
            <Text style={styles.modalBody}>{messageBody}</Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setMessageVisible(false)}>
              <Text style={styles.modalBtnText}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Verifying Modal */}
      {verifying && (
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalBox, { transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.05] }) }] }]}>
            <Ionicons name="scan" size={50} color={colors.secondary} />
            <Text style={styles.modalTitle}>Verifying Identity...</Text>
            <Text style={styles.modalBody}>Our AI is securely verifying your identity to ensure a safe space for sisters. This may take a moment.</Text>
          </Animated.View>
        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF5FB' },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', zIndex: 1000,
  },
  modalBox: {
    backgroundColor: colors.white, padding: 24, borderRadius: 20,
    width: '85%', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 12, marginBottom: 8 },
  modalBody: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  modalBtn: { backgroundColor: colors.accent, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
  modalBtnText: { color: colors.white, fontWeight: 'bold' },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  brand: { alignItems: 'center', marginBottom: 20 },
  flowerIcon: { fontSize: 52, marginBottom: 8 },
  appName: {
    fontSize: 32, fontWeight: '300', color: colors.textPrimary,
    letterSpacing: 1,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  tagline: {
    marginTop: 10, fontSize: 14, color: colors.textSecondary,
    textAlign: 'center', fontStyle: 'italic', lineHeight: 22,
  },
  card: {
    backgroundColor: colors.white, borderRadius: 24,
    padding: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 20, elevation: 6,
  },
  tabs: { flexDirection: 'row', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.accent },
  tabText: { fontSize: 16, color: colors.textSecondary, fontWeight: '500' },
  activeTabText: { color: colors.accent, fontWeight: '700' },
  cardTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  cardSubtitle: { fontSize: 14, color: colors.textSecondary, lineHeight: 20, marginBottom: 20 },
  question: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 12 },
  options: { marginBottom: 16 },
  safetyPromise: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  safetyPromiseText: { flex: 1, marginLeft: 9, color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: 14, padding: 12, marginBottom: 10,
    backgroundColor: colors.background,
  },
  optionText: { fontSize: 15, color: colors.textPrimary },
  emotionOptions: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
  emoBadge: { 
    backgroundColor: colors.background, paddingHorizontal: 12, paddingVertical: 8, 
    borderRadius: 20, marginRight: 8, marginBottom: 8,
    borderWidth: 1, borderColor: colors.border
  },
  emoBadgeActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  emoText: { fontSize: 13, color: colors.textPrimary },
  emoTextActive: { color: colors.white, fontWeight: '600' },
  loginContainer: { marginBottom: 20 },
  input: {
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, padding: 16, fontSize: 16, color: colors.textPrimary
  },
  enterBtn: {
    backgroundColor: colors.accent, paddingVertical: 16,
    borderRadius: 30, alignItems: 'center', marginBottom: 16,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  enterBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 17, letterSpacing: 0.5 },
  privacyNote: { textAlign: 'center', fontSize: 12, color: colors.textSecondary },
});
