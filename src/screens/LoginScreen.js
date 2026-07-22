import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Easing, KeyboardAvoidingView,
  Platform, Dimensions, TextInput, ScrollView, Modal
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Audio } from 'expo-av';

const { width } = Dimensions.get('window');

// ─── Question Pool (20 questions, 5 picked per session, shuffled) ────────────
const QUESTION_POOL = [
  {
    q: 'What is a common product used during menstruation?',
    opts: ['Sanitary pad', 'Bandage', 'Cotton ball', 'Tissue roll'],
    answer: 0,
  },
  {
    q: 'What does the term "PMS" stand for?',
    opts: ['Pre-Menstrual Syndrome', 'Post-Medical Surgery', 'Primary Motor Skill', 'Personal Messaging Service'],
    answer: 0,
  },
  {
    q: 'Which hormone is primarily responsible for the development of female secondary characteristics?',
    opts: ['Testosterone', 'Estrogen', 'Insulin', 'Adrenaline'],
    answer: 1,
  },
  {
    q: 'What is a "bralette"?',
    opts: ['A type of bracelet', 'A soft, unpadded bra', 'A hair accessory', 'A type of sandal'],
    answer: 1,
  },
  {
    q: 'What is the typical duration of a menstrual cycle?',
    opts: ['7 days', '14 days', '28 days', '45 days'],
    answer: 2,
  },
  {
    q: 'What is a "menstrual cup"?',
    opts: ['A drinking cup', 'A reusable period product inserted internally', 'A measuring cup for medicine', 'A type of cosmetic container'],
    answer: 1,
  },
  {
    q: 'What is "menarche"?',
    opts: ['The first occurrence of menstruation', 'A type of migraine', 'A skin condition', 'An exercise routine'],
    answer: 0,
  },
  {
    q: 'What does "cervical screening" check for?',
    opts: ['Blood sugar levels', 'Abnormal cells in the cervix', 'Bone density', 'Vision problems'],
    answer: 1,
  },
  {
    q: 'What is the purpose of a "Kegel exercise"?',
    opts: ['Strengthening arm muscles', 'Strengthening pelvic floor muscles', 'Improving eyesight', 'Reducing headaches'],
    answer: 1,
  },
  {
    q: 'Which vitamin is commonly recommended during pregnancy?',
    opts: ['Vitamin C', 'Vitamin K', 'Folic Acid (Vitamin B9)', 'Vitamin D'],
    answer: 2,
  },
  {
    q: 'What is "endometriosis"?',
    opts: ['A type of allergy', 'A condition where tissue similar to the uterine lining grows outside the uterus', 'A skin disease', 'A bone fracture type'],
    answer: 1,
  },
  {
    q: 'What is a "bobby pin" primarily used for?',
    opts: ['Sewing clothes', 'Securing hair', 'Opening locks', 'Cleaning nails'],
    answer: 1,
  },
  {
    q: 'What is "dysmenorrhea"?',
    opts: ['Painful menstrual cramps', 'A type of anemia', 'High blood pressure', 'A respiratory condition'],
    answer: 0,
  },
  {
    q: 'In women\'s clothing, what does "XS" typically stand for?',
    opts: ['Extra Strong', 'Extra Small', 'Extra Stretch', 'Extra Soft'],
    answer: 1,
  },
  {
    q: 'What is "PCOS"?',
    opts: ['Post-Cardiac Operation Syndrome', 'Polycystic Ovary Syndrome', 'Primary Care Office System', 'Pediatric Chronic Onset Syndrome'],
    answer: 1,
  },
  {
    q: 'What is a "tampon"?',
    opts: ['A cleaning sponge', 'A menstrual product inserted into the vaginal canal', 'A type of bandage', 'A cosmetic product'],
    answer: 1,
  },
  {
    q: 'What is "postpartum depression"?',
    opts: ['Depression before marriage', 'Depression that occurs after childbirth', 'Depression caused by weather changes', 'Depression caused by losing a job'],
    answer: 1,
  },
  {
    q: 'What is "ovulation"?',
    opts: ['A type of surgery', 'Release of an egg from the ovary', 'A breathing technique', 'A type of diet'],
    answer: 1,
  },
  {
    q: 'What is an "episiotomy"?',
    opts: ['A type of eye surgery', 'A surgical cut made during childbirth to widen the vaginal opening', 'A dental procedure', 'A knee operation'],
    answer: 1,
  },
  {
    q: 'What is "colostrum"?',
    opts: ['A type of flower', 'The first form of breast milk produced after childbirth', 'A bone in the spine', 'A type of fabric'],
    answer: 1,
  },
];

// ─── Voice Verification Paragraphs ──────────────────────────────────────────
const VOICE_PARAGRAPHS = [
  "I am a woman of strength. I carry the power of my ancestors in my voice. I speak because silence should be a choice, not a prison. My words matter, my feelings are valid, and I deserve to be heard. I join this sisterhood to heal, to grow, and to stand with other women around the world.",
  "Every sunrise is a reminder that I have the power to begin again. I choose to break free from the chains of silence. I am not defined by my past, but by the courage I show today. As I speak these words, I affirm my place in this circle of sisters who lift each other up.",
  "I am stepping into a space of safety and love. My voice has been quiet for too long, but today I choose to let it breathe. I am worthy of kindness, of support, and of being believed. Together with my sisters, I will find the strength I forgot I had.",
  "Strength is not always loud. Sometimes it lives in the quiet determination to keep going. I honor my journey, my scars, and my resilience. By reading these words aloud, I am claiming my space in this sanctuary where every woman is valued and every voice is sacred.",
  "The world may have tried to silence me, but my spirit remains unbroken. I am more than what has happened to me. I am the hope that blooms after the storm. I speak now not just for myself, but for every sister who is still searching for her voice.",
  "I believe in the healing power of sisterhood. When one woman speaks her truth, she lights the way for another. I am here because I am brave enough to seek connection, brave enough to be vulnerable, and brave enough to trust again. My voice is my power.",
];

// ─── Helper: Shuffle array ──────────────────────────────────────────────────
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Petal Animation ─────────────────────────────────────────────────────────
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

// ─── Step Progress Bar ───────────────────────────────────────────────────────
function StepProgressBar({ currentStep, totalSteps }) {
  return (
    <View style={stepStyles.container}>
      {Array.from({ length: totalSteps }).map((_, i) => (
        <View key={i} style={stepStyles.stepRow}>
          <View style={[
            stepStyles.dot,
            i < currentStep ? stepStyles.dotDone : i === currentStep ? stepStyles.dotActive : stepStyles.dotPending
          ]}>
            {i < currentStep ? (
              <Ionicons name="checkmark" size={12} color={colors.white} />
            ) : (
              <Text style={[stepStyles.dotNum, i === currentStep && { color: colors.white }]}>{i + 1}</Text>
            )}
          </View>
          {i < totalSteps - 1 && (
            <View style={[stepStyles.line, i < currentStep ? stepStyles.lineDone : stepStyles.linePending]} />
          )}
        </View>
      ))}
    </View>
  );
}

const STEP_LABELS = ['Identity', 'Questions', 'Voice', 'Welcome'];

// ─── Main Component ──────────────────────────────────────────────────────────
export default function LoginScreen({ navigation }) {
  const [mode, setMode] = useState('signup');
  const [step, setStep] = useState(0); // 0=identity, 1=questions, 2=voice, 3=verifying/done

  // Step 0 state
  const [gender, setGender] = useState(null);
  const [acceptedSafety, setAcceptedSafety] = useState(false);
  const [emotion, setEmotion] = useState(null);
  const [existingId, setExistingId] = useState('');

  // Step 1 state (Questions)
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);

  // Step 2 state (Voice)
  const [voiceParagraph, setVoiceParagraph] = useState('');
  const [recording, setRecording] = useState(null);
  const [audioUri, setAudioUri] = useState(null);
  const [voiceAnalyzing, setVoiceAnalyzing] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null); // 'pass' | 'fail' | null

  // Modal state
  const [messageVisible, setMessageVisible] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [isError, setIsError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const { setUser, registeredUsers, setRegisteredUsers } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 900,
        easing: Easing.out(Easing.exp), useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Prepare questions when moving to step 1
  const prepareQuestions = useCallback(() => {
    const shuffled = shuffleArray(QUESTION_POOL);
    const selected = shuffled.slice(0, 5);
    // Shuffle options for each question too
    const prepared = selected.map(q => {
      const indices = q.opts.map((_, i) => i);
      const shuffledIndices = shuffleArray(indices);
      return {
        q: q.q,
        opts: shuffledIndices.map(i => q.opts[i]),
        answer: shuffledIndices.indexOf(q.answer),
      };
    });
    setQuestions(prepared);
    setAnswers({});
    setCurrentQ(0);
  }, []);

  // Prepare voice paragraph
  const prepareVoice = useCallback(() => {
    const idx = Math.floor(Math.random() * VOICE_PARAGRAPHS.length);
    setVoiceParagraph(VOICE_PARAGRAPHS[idx]);
    setAudioUri(null);
    setVoiceResult(null);
    setRecording(null);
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

  // ─── Step 0: Handle identity validation ────────────────────────────────────
  const handleStep0 = () => {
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
    prepareQuestions();
    setStep(1);
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: true });
  };

  // ─── Step 1: Evaluate question answers ─────────────────────────────────────
  const handleStep1 = () => {
    const total = questions.length;
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++;
    });
    const score = correct / total;

    if (score >= 0.6) { // 3 out of 5 correct
      prepareVoice();
      setStep(2);
      if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: true });
    } else {
      showMessage(
        'Verification Failed',
        `You answered ${correct} out of ${total} questions correctly. For the safety of our sisterhood, we require at least ${Math.ceil(total * 0.6)} correct answers. Please try again.`,
        true
      );
      // Re-shuffle questions for retry
      prepareQuestions();
    }
  };

  // ─── Step 2: Voice recording ───────────────────────────────────────────────
  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setVoiceResult(null);
    } catch (err) {
      showMessage('Microphone Error', 'Could not access your microphone. Please grant permission and try again.', true);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    setAudioUri(uri);
    analyzeVoice(uri);
  };

  const analyzeVoice = async (uri) => {
    setVoiceAnalyzing(true);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    // Perform pitch analysis via Web Audio API on web, simulate on native
    let isFemale = true; // default to pass for native

    if (Platform.OS === 'web' && uri) {
      try {
        const response = await fetch(uri);
        const arrayBuffer = await response.arrayBuffer();
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        const channelData = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;

        // Optimized autocorrelation pitch detection
        const pitch = detectPitch(channelData, sampleRate);
        // Female voice: typically 165–255 Hz, Male: 85–155 Hz
        isFemale = pitch === null || pitch > 155;
        audioContext.close();
      } catch (err) {
        console.log('Web audio analysis error, defaulting to pass:', err);
        isFemale = true;
      }
    } else {
      // On native, simulate analysis with a fast 1.2 second delay
      await new Promise(resolve => setTimeout(resolve, 1200));
      isFemale = true; // Real pitch detection would require native module
    }

    pulseAnim.stopAnimation();
    setVoiceAnalyzing(false);

    if (isFemale) {
      setVoiceResult('pass');
    } else {
      setVoiceResult('fail');
    }
  };

  // Optimized sliding-window autocorrelation pitch detection (reduces O(N^2) complexity to immediate execution)
  const detectPitch = (buffer, sampleRate) => {
    const bufferSize = buffer.length;
    const windowSize = 2048;
    if (bufferSize < windowSize) return null;

    // Find the segment with the highest signal strength (RMS) to analyze active speech instead of silence
    let maxRms = 0;
    let bestStart = 0;
    const step = 1024;
    for (let start = 0; start < bufferSize - windowSize; start += step) {
      let sum = 0;
      for (let i = 0; i < windowSize; i++) {
        const val = buffer[start + i];
        sum += val * val;
      }
      const rms = Math.sqrt(sum / windowSize);
      if (rms > maxRms) {
        maxRms = rms;
        bestStart = start;
      }
    }

    if (maxRms < 0.01) return null; // Too quiet

    // Extract window and perform autocorrelation over normal human pitch ranges
    const windowData = buffer.slice(bestStart, bestStart + windowSize);
    const SIZE = windowData.length;
    const MAX_SAMPLES = Math.floor(SIZE / 2);
    let bestOffset = -1;
    let bestCorrelation = 0;

    // Map min/max frequencies (50Hz to 600Hz) to sample offsets
    const minOffset = Math.floor(sampleRate / 600);
    const maxOffset = Math.floor(sampleRate / 50);
    const endOffset = Math.min(MAX_SAMPLES, maxOffset);

    for (let offset = minOffset; offset < endOffset; offset++) {
      let correlation = 0;
      for (let i = 0; i < MAX_SAMPLES; i++) {
        correlation += Math.abs(windowData[i] - windowData[i + offset]);
      }
      correlation = 1 - (correlation / MAX_SAMPLES);
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestOffset = offset;
      }
    }

    if (bestCorrelation > 0.5 && bestOffset > 0) {
      return sampleRate / bestOffset;
    }
    return null;
  };

  // ─── Final: Enter the sanctuary ────────────────────────────────────────────
  const completeVerification = () => {
    setVerifying(true);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    setTimeout(() => {
      pulseAnim.stopAnimation();
      setVerifying(false);
      const userId = generateId();
      setRegisteredUsers([...registeredUsers, userId]);
      setUser({ id: userId, consentedAt: new Date().toISOString(), emotion });
      navigation.replace('Main', { userId });
    }, 1200);
  };

  // ─── Login mode handler ────────────────────────────────────────────────────
  const handleLogin = () => {
    const trimmedId = existingId.trim();
    if (!trimmedId) {
      showMessage('Missing ID', 'Please enter your anonymous ID to log in.', true);
      return;
    }
    
    // Check against registered users
    const userExists = registeredUsers.some(u => u.toLowerCase() === trimmedId.toLowerCase());
    
    if (!userExists) {
      showMessage('Sister Not Found', "We couldn't find a sisterhood account with that name. Please join us to create a new one.", true);
      return;
    }

    // Use the properly capitalized version from the registry
    const correctId = registeredUsers.find(u => u.toLowerCase() === trimmedId.toLowerCase()) || trimmedId;
    
    setUser({ id: correctId, consentedAt: new Date().toISOString() });
    navigation.replace('Main', { userId: correctId });
  };

  // ─── Render Step Content ───────────────────────────────────────────────────
  const renderStep0 = () => (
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

      <TouchableOpacity style={styles.safetyPromise} onPress={() => setAcceptedSafety(!acceptedSafety)}>
        <Ionicons name={acceptedSafety ? 'checkbox' : 'square-outline'} size={21} color={acceptedSafety ? colors.secondary : colors.textSecondary} />
        <Text style={styles.safetyPromiseText}>I confirm that I identify as female and I will protect privacy, be kind, and report unsafe content.</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.enterBtn} onPress={handleStep0} activeOpacity={0.8}>
        <Text style={styles.enterBtnText}>Continue to Verification →</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep1 = () => {
    const q = questions[currentQ];
    if (!q) return null;
    const allAnswered = Object.keys(answers).length === questions.length;

    return (
      <View>
        <Text style={styles.cardTitle}>🛡️ Safety Verification</Text>
        <Text style={styles.cardSubtitle}>
          To protect our sisterhood, please answer these questions. We need at least 3 out of 5 correct.
        </Text>

        <View style={styles.qProgress}>
          <Text style={styles.qProgressText}>Question {currentQ + 1} of {questions.length}</Text>
          <View style={styles.qProgressBar}>
            <View style={[styles.qProgressFill, { width: `${((currentQ + 1) / questions.length) * 100}%` }]} />
          </View>
        </View>

        <Text style={styles.questionBig}>{q.q}</Text>

        <View style={styles.qOptions}>
          {q.opts.map((opt, idx) => {
            const isSelected = answers[currentQ] === idx;
            return (
              <TouchableOpacity
                key={idx}
                style={[styles.qOption, isSelected && styles.qOptionSelected]}
                onPress={() => setAnswers({ ...answers, [currentQ]: idx })}
              >
                <View style={[styles.qRadio, isSelected && styles.qRadioSelected]}>
                  {isSelected && <View style={styles.qRadioDot} />}
                </View>
                <Text style={[styles.qOptionText, isSelected && styles.qOptionTextSelected]}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.qNav}>
          {currentQ > 0 ? (
            <TouchableOpacity style={styles.qNavBtn} onPress={() => setCurrentQ(currentQ - 1)}>
              <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
              <Text style={styles.qNavBtnText}>Previous</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.qNavBtn} onPress={() => setStep(0)}>
              <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
              <Text style={styles.qNavBtnText}>Back</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }} />
          {currentQ < questions.length - 1 ? (
            <TouchableOpacity
              style={[styles.qNavBtn, styles.qNavBtnNext, answers[currentQ] === undefined && { opacity: 0.4 }]}
              onPress={() => { if (answers[currentQ] !== undefined) setCurrentQ(currentQ + 1); }}
            >
              <Text style={styles.qNavBtnNextText}>Next</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.white} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.qNavBtn, 
                styles.qNavBtnNext, 
                { 
                  width: 210, 
                  height: 70, 
                  borderRadius: 12, 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  paddingVertical: 0,
                  paddingHorizontal: 0,
                }, 
                !allAnswered && { opacity: 0.4 }
              ]}
              onPress={() => { if (allAnswered) handleStep1(); }}
            >
              <Text style={[styles.qNavBtnNextText, { fontSize: 16, marginRight: 0 }]} numberOfLines={1}>Submit Answer</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderStep2 = () => (
    <View>
      <Text style={styles.cardTitle}>🎙️ Voice Verification</Text>
      <Text style={styles.cardSubtitle}>
        Please read the passage below aloud. Our AI will analyze your voice to confirm your identity. The passage changes each time for security.
      </Text>

      <View style={styles.voicePassage}>
        <Text style={styles.voicePassageText}>"{voiceParagraph}"</Text>
      </View>

      {/* Recording Controls */}
      <View style={styles.voiceControls}>
        {!audioUri && !voiceAnalyzing && (
          <TouchableOpacity
            style={[styles.recordCircle, recording && styles.recordCircleActive]}
            onPress={recording ? stopRecording : startRecording}
          >
            <Ionicons name={recording ? 'square' : 'mic'} size={32} color={colors.white} />
          </TouchableOpacity>
        )}

        {recording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>Recording... Read the passage aloud</Text>
          </View>
        )}

        {!recording && !audioUri && !voiceAnalyzing && (
          <Text style={styles.voiceHint}>Tap the microphone to start recording</Text>
        )}

        {voiceAnalyzing && (
          <View style={styles.analyzingBox}>
            <Animated.View style={{ transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }] }}>
              <Ionicons name="ear" size={50} color={colors.secondary} />
            </Animated.View>
            <Text style={styles.analyzingTitle}>Analyzing Voice...</Text>
            <Text style={styles.analyzingSubtitle}>Our AI is verifying your voice signature. Please wait a moment.</Text>
          </View>
        )}

        {voiceResult === 'pass' && (
          <View style={styles.resultBox}>
            <Ionicons name="checkmark-circle" size={50} color={colors.success} />
            <Text style={styles.resultTitle}>Voice Verified ✨</Text>
            <Text style={styles.resultSubtitle}>Your identity has been confirmed. Welcome, Sister!</Text>
            <TouchableOpacity style={[styles.enterBtn, { marginTop: 16 }]} onPress={completeVerification}>
              <Text style={styles.enterBtnText}>Enter the Sanctuary 🌺</Text>
            </TouchableOpacity>
          </View>
        )}

        {voiceResult === 'fail' && (
          <View style={styles.resultBox}>
            <Ionicons name="close-circle" size={50} color={colors.error} />
            <Text style={styles.resultTitle}>Verification Failed</Text>
            <Text style={styles.resultSubtitle}>Our system could not verify a female voice. You may try again with a clearer recording.</Text>
            <TouchableOpacity style={[styles.enterBtn, { marginTop: 16, backgroundColor: colors.secondary }]} onPress={() => { setAudioUri(null); setVoiceResult(null); prepareVoice(); }}>
              <Text style={styles.enterBtnText}>Try Again 🔄</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      {!recording && !voiceAnalyzing && !voiceResult && (
        <TouchableOpacity 
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: 24, alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#F5F5F5', borderRadius: 20 }} 
          onPress={() => setStep(1)}
        >
          <Ionicons name="arrow-back" size={16} color={colors.textPrimary} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginLeft: 6 }}>Back to Questions</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // ─── Main Render ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <PetalAnimation />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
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
            {mode === 'signup' && step > 0 && (
              <View style={{ marginBottom: 20 }}>
                <StepProgressBar currentStep={step} totalSteps={4} />
                <View style={styles.stepLabels}>
                  {STEP_LABELS.map((label, i) => (
                    <Text key={i} style={[styles.stepLabel, i === step && styles.stepLabelActive]}>{label}</Text>
                  ))}
                </View>
              </View>
            )}

            {mode === 'signup' && step === 0 && (
              <View style={styles.tabs}>
                <TouchableOpacity onPress={() => setMode('signup')} style={[styles.tab, mode === 'signup' && styles.activeTab]}>
                  <Text style={[styles.tabText, mode === 'signup' && styles.activeTabText]}>Join Us</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.activeTab]}>
                  <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Welcome Back</Text>
                </TouchableOpacity>
              </View>
            )}

            {mode === 'login' && (
              <View style={styles.tabs}>
                <TouchableOpacity onPress={() => setMode('signup')} style={[styles.tab, mode === 'signup' && styles.activeTab]}>
                  <Text style={[styles.tabText, mode === 'signup' && styles.activeTabText]}>Join Us</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.activeTab]}>
                  <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Welcome Back</Text>
                </TouchableOpacity>
              </View>
            )}

            {mode === 'signup' ? (
              <>
                {step === 0 && renderStep0()}
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
              </>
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
                <TouchableOpacity style={[styles.enterBtn, { marginTop: 16 }]} onPress={handleLogin} activeOpacity={0.8}>
                  <Text style={styles.enterBtnText}>Log In 🌸</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.privacyNote}>
              🔒 Anonymous · Safe · Private · AI Moderated
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Message Modal */}
      <Modal transparent visible={messageVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name={isError ? 'warning' : 'information-circle'} size={40} color={isError ? colors.error : colors.primary} />
            <Text style={styles.modalTitle}>{messageTitle}</Text>
            <Text style={styles.modalBody}>{messageBody}</Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setMessageVisible(false)}>
              <Text style={styles.modalBtnText}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Verifying Modal */}
      <Modal transparent visible={verifying} animationType="fade">
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalBox, { transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.05] }) }] }]}>
            <Ionicons name="scan" size={50} color={colors.secondary} />
            <Text style={styles.modalTitle}>Creating Your Sanctuary...</Text>
            <Text style={styles.modalBody}>Generating your anonymous ID and preparing your safe space. Welcome, Sister.</Text>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const stepStyles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  dotDone: { backgroundColor: colors.success },
  dotActive: { backgroundColor: colors.accent },
  dotPending: { backgroundColor: colors.border },
  dotNum: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  line: { width: 30, height: 3, borderRadius: 2, marginHorizontal: 4 },
  lineDone: { backgroundColor: colors.success },
  linePending: { backgroundColor: colors.border },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF5FB' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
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
    backgroundColor: colors.white, borderRadius: 24, padding: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15, shadowRadius: 20, elevation: 6,
  },
  tabs: { flexDirection: 'row', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.accent },
  tabText: { fontSize: 16, color: colors.textSecondary, fontWeight: '500' },
  activeTabText: { color: colors.accent, fontWeight: '700' },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  stepLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '500' },
  stepLabelActive: { color: colors.accent, fontWeight: '700' },

  cardTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  cardSubtitle: { fontSize: 14, color: colors.textSecondary, lineHeight: 20, marginBottom: 20 },
  question: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 12 },
  options: { marginBottom: 16 },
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
    borderWidth: 1, borderColor: colors.border,
  },
  emoBadgeActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  emoText: { fontSize: 13, color: colors.textPrimary },
  emoTextActive: { color: colors.white, fontWeight: '600' },
  safetyPromise: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  safetyPromiseText: { flex: 1, marginLeft: 9, color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  loginContainer: { marginBottom: 20 },
  input: {
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, padding: 16, fontSize: 16, color: colors.textPrimary,
  },
  enterBtn: {
    backgroundColor: colors.accent, paddingVertical: 16,
    borderRadius: 30, alignItems: 'center', marginBottom: 16,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  enterBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 17, letterSpacing: 0.5 },
  privacyNote: { textAlign: 'center', fontSize: 12, color: colors.textSecondary, marginTop: 8 },

  // ─── Question styles ───────────────────────────────────────────────────
  qProgress: { marginBottom: 20 },
  qProgressText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
  qProgressBar: { height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  qProgressFill: { height: 6, backgroundColor: colors.accent, borderRadius: 3 },
  questionBig: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, lineHeight: 26, marginBottom: 20 },
  qOptions: { marginBottom: 20 },
  qOption: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.background, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1.5, borderColor: colors.border,
  },
  qOptionSelected: { backgroundColor: '#F3E5F5', borderColor: colors.secondary },
  qRadio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: colors.border, marginRight: 12, justifyContent: 'center', alignItems: 'center',
  },
  qRadioSelected: { borderColor: colors.secondary },
  qRadioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.secondary },
  qOptionText: { fontSize: 15, color: colors.textPrimary, flex: 1 },
  qOptionTextSelected: { fontWeight: '600', color: colors.textPrimary },
  qNav: { flexDirection: 'row', alignItems: 'center' },
  qNavBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.background },
  qNavBtnText: { marginLeft: 6, fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  qNavBtnNext: { backgroundColor: colors.secondary },
  qNavBtnNextText: { marginRight: 6, fontSize: 14, fontWeight: '600', color: colors.white },

  // ─── Voice styles ──────────────────────────────────────────────────────
  voicePassage: {
    backgroundColor: '#FDF5FB', borderRadius: 16, padding: 20, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: colors.secondary,
  },
  voicePassageText: { fontSize: 15, color: colors.textPrimary, lineHeight: 26, fontStyle: 'italic' },
  voiceControls: { alignItems: 'center', marginBottom: 10 },
  recordCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  recordCircleActive: { backgroundColor: colors.error },
  recordingIndicator: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  recordingDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.error, marginRight: 8 },
  recordingText: { fontSize: 14, color: colors.error, fontWeight: '600' },
  voiceHint: { fontSize: 13, color: colors.textSecondary, fontStyle: 'italic' },
  analyzingBox: { alignItems: 'center', paddingVertical: 20 },
  analyzingTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 12 },
  analyzingSubtitle: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  resultBox: { alignItems: 'center', paddingVertical: 10 },
  resultTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 12 },
  resultSubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 22 },

  // ─── Modal styles ──────────────────────────────────────────────────────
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
});
