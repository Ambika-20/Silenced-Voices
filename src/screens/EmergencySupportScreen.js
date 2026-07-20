import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Alert, Linking, Modal, KeyboardAvoidingView, Platform
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const REGIONS = ['South Asia', 'Middle East', 'Africa', 'Europe', 'North America', 'South America', 'Southeast Asia', 'Other'];

const HELPLINES = {
  'South Asia': [
    { name: 'iCall India', number: '9152987821', type: 'Mental Health' },
    { name: 'Snehi India', number: '044-24640050', type: 'Emotional Support' },
  ],
  'Middle East': [
    { name: 'Egypt Emergency', number: '123', type: 'Police/Emergency' },
    { name: 'Befrienders Worldwide', number: 'befrienders.org', type: 'Mental Health' },
  ],
  'Africa': [
    { name: 'SADAG South Africa', number: '0800 21 22 23', type: 'Mental Health' },
    { name: 'Lifeline Nigeria', number: '+234-809-210-6493', type: 'Crisis Support' },
  ],
  'North America': [
    { name: 'National DV Hotline', number: '1-800-799-7233', type: 'Domestic Violence' },
    { name: '988 Suicide & Crisis', number: '988', type: 'Mental Health' },
  ],
  'Europe': [
    { name: 'European Emergency', number: '112', type: 'Emergency' },
    { name: 'SOS Helpline', number: '116123', type: 'Emotional Support' },
  ],
  'South America': [
    { name: 'Brazil Crisis Line', number: '188', type: 'Mental Health' },
    { name: 'Emergency Brazil', number: '190', type: 'Police' },
  ],
  'Southeast Asia': [
    { name: 'Befrienders KL', number: '03-76272929', type: 'Emotional Support' },
    { name: 'Philippines Hopeline', number: '804-4673', type: 'Mental Health' },
  ],
  'Other': [
    { name: 'International Association', number: 'iasp.info', type: 'Global Resource' },
    { name: 'Crisis Text Line', number: 'Text HOME to 741741', type: 'Crisis Support' },
  ],
};

// ─── Chatbot Modal ────────────────────────────────────────────────────────────
function ChatbotModal({ visible, onClose, region }) {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello. You are safe here. I am an automated guide. How can I support you right now?' }
  ]);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    const newMsgs = [...messages, { id: Date.now(), sender: 'user', text: input }];
    setMessages(newMsgs);
    setInput('');
    
    setTimeout(() => {
      let reply = 'I understand. Since you are in ' + (region || 'an unspecified region') + ', would you like me to connect you to a local helpline?';
      if (input.toLowerCase().includes('call') || input.toLowerCase().includes('help')) {
        reply = 'I can initiate a call for you immediately. Please tap the phone button above if you need instant help.';
      }
      setMessages(msgs => [...msgs, { id: Date.now()+1, sender: 'bot', text: reply }]);
    }, 1000);
  };

  const makeEmergencyCall = () => {
    Alert.alert('Initiating Call', 'Are you sure you want to call the emergency services for your region?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call Now', onPress: () => Linking.openURL('tel:911').catch(() => Alert.alert('Error', 'Unable to make a call from this device.')) }
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="chatbubbles" size={24} color={colors.secondary} />
              <Text style={styles.modalTitle}>Safe Guide</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={makeEmergencyCall} style={{ marginRight: 16 }}>
                <Ionicons name="call" size={24} color="#E91E63" />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={28} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
            {messages.map(m => (
              <View key={m.id} style={m.sender === 'bot' ? styles.botMsg : styles.userMsg}>
                <Text style={m.sender === 'bot' ? styles.botMsgText : styles.userMsgText}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              value={input}
              onChangeText={setInput}
              placeholder="Type your message..."
              placeholderTextColor={colors.textSecondary}
            />
            <TouchableOpacity onPress={send} style={styles.chatSendBtn}>
              <Ionicons name="send" size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function EmergencySupportScreen({ navigation }) {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [showRegions, setShowRegions] = useState(false);
  const [chatVisible, setChatVisible] = useState(false);

  const helplines = selectedRegion ? HELPLINES[selectedRegion] || [] : [];
  
  const contactHelpline = async (contact, name) => {
    const digits = contact.replace(/[^0-9+]/g, '');
    if (!digits) {
      Alert.alert('Resource information', contact);
      return;
    }
    
    Alert.alert(
      `Call ${name}?`,
      `Are you sure you want to dial ${contact}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call Now', 
          onPress: async () => {
            try {
              await Linking.openURL(`tel:${digits}`);
            } catch {
              Alert.alert('Unable to call', `Please dial ${contact} from your phone.`);
            }
          }
        }
      ]
    );
  };

  const handleQuickAction = (label) => {
    if (!selectedRegion) {
      Alert.alert('Select Region', 'Please select your region first so we can find local resources for you.');
      return;
    }
    Alert.alert(label, `Fetching nearest verified ${label.toLowerCase()} resources for ${selectedRegion}...`);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Disguised Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="calculator-outline" size={20} color={colors.textSecondary} style={{ marginRight: 6 }} />
          <Text style={styles.title}>System Utilities</Text>
        </View>
        <TouchableOpacity style={styles.quickExit} onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })} accessibilityLabel="Quickly leave this support screen">
          <Ionicons name="close-circle" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.securityBadge}>
          <Ionicons name="lock-closed" size={20} color="#2E7D32" />
          <Text style={styles.securityText}>
            Secure & Private. Your location is NOT tracked. You choose your region manually. No data is stored.
          </Text>
        </View>

        {/* Region Selector */}
        <Text style={styles.label}>Select Your Region</Text>
        <TouchableOpacity
          style={styles.regionSelector}
          onPress={() => setShowRegions(!showRegions)}
        >
          <Text style={styles.regionSelectorText}>
            {selectedRegion || 'Tap to choose your region...'}
          </Text>
          <Ionicons name={showRegions ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {showRegions && (
          <View style={styles.regionList}>
            {REGIONS.map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.regionItem, selectedRegion === r && styles.regionItemActive]}
                onPress={() => { setSelectedRegion(r); setShowRegions(false); }}
              >
                <Text style={[styles.regionItemText, selectedRegion === r && styles.regionItemTextActive]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Quick Action Tiles */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.helpGrid}>
          {[
            { icon: 'home-outline', label: 'Find Shelter', color: '#E8F5E9' },
            { icon: 'medkit-outline', label: 'Mental Health', color: '#FCE4EC' },
            { icon: 'document-text-outline', label: 'Legal Aid', color: '#E3F2FD' },
            { icon: 'people-outline', label: 'NGO Support', color: '#F3E5F5' },
          ].map((item, i) => (
            <TouchableOpacity key={i} style={[styles.helpCard, { backgroundColor: item.color }]} onPress={() => handleQuickAction(item.label)}>
              <Ionicons name={item.icon} size={28} color={colors.textPrimary} />
              <Text style={styles.helpCardLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Chatbot */}
        <View style={styles.chatbotBox}>
          <Ionicons name="chatbubbles-outline" size={28} color={colors.white} />
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.chatbotTitle}>Emergency Guide (Bot)</Text>
            <Text style={styles.chatbotDesc}>Not sure what to do? Our automated guide will walk you through your options step by step.</Text>
          </View>
          <TouchableOpacity
            onPress={() => setChatVisible(true)}
            style={styles.chatBtn}
          >
            <Text style={styles.chatBtnText}>Start</Text>
          </TouchableOpacity>
        </View>

        {/* Helplines */}
        {selectedRegion && (
          <>
            <Text style={styles.sectionTitle}>Direct Helplines</Text>
            {helplines.map((h, i) => (
              <TouchableOpacity key={i} style={styles.helplineCard} onPress={() => contactHelpline(h.number, h.name)} accessibilityLabel={`Contact ${h.name}`}>
                <View style={styles.helplineInfo}>
                  <Text style={styles.helplineName}>{h.name}</Text>
                  <Text style={styles.helplineType}>{h.type}</Text>
                </View>
                <View style={styles.helplineContact}>
                  <Ionicons name="call" size={18} color={colors.white} />
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        <Text style={styles.resourceNote}>Resources shown in this MVP are illustrative. Verify local availability before relying on them in an emergency.</Text>
      </ScrollView>

      <ChatbotModal visible={chatVisible} onClose={() => setChatVisible(false)} region={selectedRegion} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F5' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 16,
    backgroundColor: colors.background,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: 16, fontWeight: '500', color: colors.textSecondary },
  scrollContent: { padding: 20, paddingBottom: 40 },
  quickExit: { padding: 4 },
  securityBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E8F5E9', borderRadius: 12,
    padding: 15, marginBottom: 25,
  },
  securityText: { flex: 1, marginLeft: 10, color: '#2E7D32', fontSize: 13, lineHeight: 20 },
  label: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginBottom: 10 },
  regionSelector: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.white, borderRadius: 12,
    padding: 15, borderWidth: 1, borderColor: colors.border,
    marginBottom: 5,
  },
  regionSelectorText: { color: colors.textSecondary, fontSize: 15 },
  regionList: {
    backgroundColor: colors.white, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, marginBottom: 20,
  },
  regionItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
  regionItemActive: { backgroundColor: colors.primary },
  regionItemText: { color: colors.textPrimary, fontSize: 15 },
  regionItemTextActive: { color: colors.white, fontWeight: '600' },
  sectionTitle: {
    fontSize: 17, fontWeight: '700',
    color: colors.textPrimary, marginTop: 10, marginBottom: 12,
  },
  helplineCard: {
    backgroundColor: colors.white, borderRadius: 14,
    padding: 15, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  helplineInfo: { flex: 1 },
  helplineName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  helplineType: { fontSize: 13, color: colors.textSecondary, marginTop: 3 },
  helplineContact: { backgroundColor: '#E91E63', padding: 12, borderRadius: 20 },
  helpGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10,
  },
  helpCard: {
    width: '48%', padding: 20, borderRadius: 16,
    alignItems: 'center', marginBottom: 12,
  },
  helpCardLabel: {
    marginTop: 10, fontWeight: '600', color: colors.textPrimary, textAlign: 'center', fontSize: 13
  },
  chatbotBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.secondary, borderRadius: 16,
    padding: 20, marginTop: 10, marginBottom: 15,
  },
  chatbotTitle: { color: colors.white, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  chatbotDesc: { color: '#f0e8f5', fontSize: 12, lineHeight: 18 },
  chatBtn: {
    backgroundColor: colors.white, paddingHorizontal: 15,
    paddingVertical: 8, borderRadius: 20,
  },
  chatBtnText: { color: colors.secondary, fontWeight: 'bold' },
  resourceNote: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 14 },
  
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, height: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginLeft: 8 },
  botMsg: { backgroundColor: colors.white, padding: 14, borderRadius: 16, alignSelf: 'flex-start', maxWidth: '85%', marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  botMsgText: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  userMsg: { backgroundColor: '#E3F2FD', padding: 14, borderRadius: 16, alignSelf: 'flex-end', maxWidth: '85%', marginBottom: 12 },
  userMsgText: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  chatInput: { flex: 1, backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  chatSendBtn: { backgroundColor: colors.secondary, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
});
