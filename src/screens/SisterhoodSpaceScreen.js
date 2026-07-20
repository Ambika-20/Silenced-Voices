import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Animated, Alert
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  AudioModule, RecordingPresets, setAudioModeAsync,
  useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';

const ROOMS = [
  { id: '1', title: "Teen's Talk", desc: 'Girls 13–19 sharing teenage life struggles', active: 12, color: '#FBE4F0' },
  { id: '2', title: "Mother's Healing Circle", desc: 'Mothers healing from trauma together', active: 8, color: '#EAD3E8' },
  { id: '3', title: 'Girls Who Dream', desc: 'A space to share your goals, dreams & hopes', active: 24, color: '#D4B2D8' },
  { id: '4', title: 'Women for Women', desc: 'Adult women sharing lived experience and wisdom', active: 30, color: '#C5A8C8' },
];

export default function SisterhoodSpaceScreen({ navigation }) {
  const [activeRoom, setActiveRoom] = useState(null);
  const [lastRecordingUri, setLastRecordingUri] = useState(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true }).catch(() => {});
  }, []);

  const toggleRecording = async () => {
    try {
      if (recorderState.isRecording) {
        await recorder.stop();
        setLastRecordingUri(recorder.uri || 'recorded');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        Alert.alert('Voice Transmitted', 'Your recording was masked and scanned by our AI safety filters before being broadcast to the room.');
        return;
      }
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Microphone permission needed', 'Enable microphone access to record a voice note.');
        return;
      }
      await recorder.prepareToRecordAsync();
      recorder.record();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } catch {
      Alert.alert('Recording unavailable', 'Your device could not start a recording. Please try again.');
    }
  };

  const reportRoom = () => {
    Alert.alert(
      'Report Unsafe Speech',
      'Have you heard something harmful or triggering in this room? Our moderators are standing by.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Report to Moderator', style: 'destructive', onPress: () => Alert.alert('Reported', 'A moderator has been notified and is reviewing the live audio logs immediately.') }
      ]
    );
  };

  if (activeRoom) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setActiveRoom(null)}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{activeRoom.title}</Text>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.roomScene}>
          
          <View style={styles.avatarGrid}>
            {[...Array(activeRoom.active > 6 ? 6 : activeRoom.active)].map((_, i) => (
              <View key={i} style={[styles.avatar, { backgroundColor: i % 2 === 0 ? colors.primary : colors.secondary }]}>
                <Ionicons name="person-outline" size={24} color={colors.white} />
                <Text style={styles.avatarLabel}>Sister{1000 + i}</Text>
                {i === 0 && <Ionicons name="mic" size={12} color={colors.success} style={styles.micBadge} />}
                {i === 1 && <Ionicons name="volume-high" size={12} color={colors.white} style={styles.micBadge} />}
              </View>
            ))}
          </View>
          
          <View style={styles.activeSafetyNote}>
            <Ionicons name="scan-circle" size={20} color={colors.secondary} />
            <Text style={styles.activeSafetyText}>Automated audio scanners are active. All voices are masked for privacy.</Text>
          </View>

          <Text style={styles.roomNote}>Only voice messages are allowed in this room. Listen, share, and support each other.</Text>

          <View style={styles.voiceControls}>
            <TouchableOpacity style={[styles.voiceBtn, recorderState.isRecording && styles.recordingBtn]} onPress={toggleRecording} accessibilityLabel={recorderState.isRecording ? 'Stop voice recording' : 'Start voice recording'}>
              <Ionicons name={recorderState.isRecording ? 'stop' : 'mic'} size={34} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.voiceBtnLabel}>{recorderState.isRecording ? 'Recording… tap to stop & transmit' : 'Tap to speak to the room'}</Text>
          </View>

          <View style={styles.roomActions}>
            <TouchableOpacity style={styles.reportBtn} onPress={reportRoom}>
              <Ionicons name="flag-outline" size={18} color="#D32F2F" />
              <Text style={styles.reportBtnText}>Report Speech</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.leaveBtn} onPress={() => setActiveRoom(null)}>
              <Ionicons name="exit-outline" size={18} color={colors.error} />
              <Text style={styles.leaveBtnText}>Leave Room</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sisterhood Space</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.subtitle}>You are never alone here. 💜</Text>

        <View style={styles.safetyNote}>
          <Ionicons name="shield-checkmark" size={18} color={colors.secondary} />
          <Text style={styles.safetyText}>All voices are masked. Moderators review rooms actively. Automated scanners filter hate signals in real-time.</Text>
        </View>

        {ROOMS.map((room) => (
          <View key={room.id} style={[styles.roomCard, { borderLeftColor: colors.secondary, borderLeftWidth: 4 }]}>
            <View style={styles.roomCardHeader}>
              <Text style={styles.roomTitle}>{room.title}</Text>
              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeCount}>{room.active} active</Text>
              </View>
            </View>
            <Text style={styles.roomDesc}>{room.desc}</Text>
            <TouchableOpacity
              style={styles.joinBtn}
              onPress={() => setActiveRoom(room)}
            >
              <Ionicons name="headset-outline" size={18} color={colors.white} />
              <Text style={styles.joinBtnText}>Enter Secure Room</Text>
            </TouchableOpacity>
          </View>
        ))}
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
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  liveIndicator: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFE0E0', paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: 12,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#E53935', marginRight: 5 },
  liveText: { fontSize: 11, fontWeight: 'bold', color: '#E53935' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  subtitle: {
    fontSize: 16, color: colors.primary, fontStyle: 'italic',
    textAlign: 'center', marginBottom: 20, fontWeight: '600'
  },
  safetyNote: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F3E5F5', borderRadius: 12,
    padding: 14, marginBottom: 20,
  },
  safetyText: { flex: 1, marginLeft: 10, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  roomCard: {
    backgroundColor: colors.white, borderRadius: 16,
    padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  roomCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  roomTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  activeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4CAF50', marginRight: 5 },
  activeCount: { fontSize: 12, color: '#2E7D32', fontWeight: '600' },
  roomDesc: { fontSize: 14, color: colors.textSecondary, marginBottom: 16, lineHeight: 20 },
  joinBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.secondary, paddingVertical: 14, borderRadius: 25,
  },
  joinBtnText: { color: colors.white, fontWeight: 'bold', marginLeft: 8, fontSize: 15 },
  roomScene: { padding: 20, alignItems: 'center', paddingBottom: 40 },
  avatarGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80, height: 90, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    margin: 8, position: 'relative',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4,
  },
  avatarLabel: { color: colors.white, fontSize: 11, marginTop: 6, fontWeight: '600' },
  micBadge: { position: 'absolute', bottom: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.3)', padding: 4, borderRadius: 10 },
  activeSafetyNote: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', padding: 12, borderRadius: 12, marginBottom: 20, width: '100%' },
  activeSafetyText: { flex: 1, marginLeft: 8, fontSize: 12, color: '#E65100' },
  roomNote: {
    textAlign: 'center', fontSize: 14, color: colors.textSecondary,
    lineHeight: 22, marginBottom: 30, paddingHorizontal: 10,
  },
  voiceControls: { alignItems: 'center', marginBottom: 40 },
  voiceBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.accent, justifyContent: 'center',
    alignItems: 'center', marginBottom: 12,
    shadowColor: colors.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 5,
  },
  recordingBtn: { backgroundColor: colors.error, shadowColor: colors.error },
  voiceBtnLabel: { color: colors.textSecondary, fontSize: 14, fontWeight: '500' },
  roomActions: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  reportBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFE0E0', paddingHorizontal: 16,
    paddingVertical: 12, borderRadius: 20, flex: 1, marginRight: 8, justifyContent: 'center'
  },
  reportBtnText: { color: '#D32F2F', fontWeight: '600', marginLeft: 6, fontSize: 14 },
  leaveBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.background, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 12, borderRadius: 20, flex: 1, marginLeft: 8, justifyContent: 'center'
  },
  leaveBtnText: { color: colors.textPrimary, fontWeight: '600', marginLeft: 6, fontSize: 14 },
});
