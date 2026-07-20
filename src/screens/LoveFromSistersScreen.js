import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal, Alert
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

function HelpModal({ visible, onClose, request, onConfirm }) {
  if (!request) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Support a Sister 💖</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalSubtitle}>You are offering to help with:</Text>
            <View style={styles.requestPreview}>
              <Ionicons name="mail-outline" size={18} color={colors.primary} />
              <Text style={styles.requestPreviewText}>{request.request}</Text>
            </View>

            <Text style={styles.sectionTitle}>How it works securely:</Text>
            
            <View style={styles.processStep}>
              <Ionicons name="card-outline" size={24} color={colors.accent} />
              <View style={styles.processInfo}>
                <Text style={styles.processTitle}>Secure Platform Transfer</Text>
                <Text style={styles.processDesc}>Your support (funds or items) is sent to our verified platform gateway, not directly to the user.</Text>
              </View>
            </View>
            
            <View style={styles.processStep}>
              <Ionicons name="cube-outline" size={24} color={colors.secondary} />
              <View style={styles.processInfo}>
                <Text style={styles.processTitle}>Logistics & Fulfillment</Text>
                <Text style={styles.processDesc}>Our staff verifies the request privately and manages the delivery to ensure safety and transparency.</Text>
              </View>
            </View>

            <View style={styles.processStep}>
              <Ionicons name="lock-closed-outline" size={24} color="#4CAF50" />
              <View style={styles.processInfo}>
                <Text style={styles.processTitle}>100% Private</Text>
                <Text style={styles.processDesc}>Your identity and the recipient's identity are completely protected and never shared with each other.</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={onConfirm}>
              <Text style={styles.primaryBtnText}>Proceed to Secure Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
              <Text style={styles.secondaryBtnText}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function LoveFromSistersScreen({ navigation }) {
  const { requests, setRequests } = useApp();
  const [activeTab, setActiveTab] = useState('browse');
  const [newRequest, setNewRequest] = useState('');
  const [submitted, setSubmitted] = useState(false);
  
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [helpModalVisible, setHelpModalVisible] = useState(false);

  const handleSubmit = () => {
    if (!newRequest.trim()) return;
    setRequests([{ id: Date.now().toString(), request: newRequest.trim(), verified: false, supporters: 0, helped: false }, ...requests]);
    setSubmitted(true);
    setNewRequest('');
  };

  const handleHelp = (item) => {
    setSelectedRequest(item);
    setHelpModalVisible(true);
  };

  const confirmHelp = () => {
    if (selectedRequest) {
      setRequests(requests.map(r => r.id === selectedRequest.id ? { ...r, helped: true, supporters: r.supporters + 1 } : r));
      setHelpModalVisible(false);
      Alert.alert('Support Initiated', 'Thank you for your kindness! You will be redirected to the secure payment gateway in the full app.');
    }
  };

  const renderRequest = (item) => (
    <View key={item.id} style={styles.requestCard}>
      <View style={styles.requestTop}>
        <Ionicons name="mail-outline" size={20} color={colors.primary} />
        <Text style={styles.requestText}>{item.request}</Text>
      </View>
      <View style={styles.requestFooter}>
        {item.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={14} color={colors.success} />
            <Text style={styles.verifiedText}>Verified Need</Text>
          </View>
        )}
        <View style={styles.supportersRow}>
          <Ionicons name="heart" size={14} color={colors.accent} />
          <Text style={styles.supportersText}>{item.supporters} sisters helping</Text>
        </View>
        
        {item.helped ? (
           <View style={[styles.helpBtn, { backgroundColor: '#E8F5E9' }]}>
             <Ionicons name="checkmark-circle" size={14} color="#2E7D32" />
             <Text style={[styles.helpBtnText, { color: '#2E7D32', marginLeft: 4 }]}>Support Pending</Text>
           </View>
        ) : (
          <TouchableOpacity style={styles.helpBtn} onPress={() => handleHelp(item)}>
            <Text style={styles.helpBtnText}>Send Support</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Love From Sisters</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.subtitle}>From the hands of one sister to another... 🌸</Text>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {[{ key: 'browse', label: 'Offer Support' }, { key: 'ask', label: 'Ask for Help' }].map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => { setActiveTab(tab.key); setSubmitted(false); }}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'browse' ? (
          <>
            <View style={styles.infoBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Virtual Letterbox Open</Text>
                <Text style={styles.infoText}>Closes in 5 days. All requests are anonymous and verified privately by our staff.</Text>
              </View>
              <Ionicons name="time-outline" size={28} color={colors.secondary} />
            </View>
            {requests.map(renderRequest)}
          </>
        ) : (
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            {submitted ? (
              <View style={styles.successBox}>
                <Text style={styles.successIcon}>💌</Text>
                <Text style={styles.successTitle}>Your request is safely placed.</Text>
                <Text style={styles.successDesc}>
                  Our team will verify it privately. Once approved, sisters who want to help will see it — but your identity remains completely hidden.
                </Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => setSubmitted(false)}>
                  <Text style={styles.primaryBtnText}>Submit Another Need</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text style={styles.askLabel}>What do you need help with?</Text>
                <Text style={styles.askNote}>
                  Be as specific or as vague as you're comfortable with. We will never share who you are. (e.g. "I need a sanitary kit", "I need funds for online class books")
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="I need..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  value={newRequest}
                  onChangeText={setNewRequest}
                  textAlignVertical="top"
                />
                
                <View style={styles.securityNoteBox}>
                  <Ionicons name="lock-closed" size={16} color={colors.secondary} />
                  <Text style={styles.securityNoteBoxText}>Your identity is strictly protected. If someone offers help, our platform handles logistics securely.</Text>
                </View>

                <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmit}>
                  <Text style={styles.primaryBtnText}>Place in Letterbox 💌</Text>
                </TouchableOpacity>
              </View>
            )}
          </KeyboardAvoidingView>
        )}
      </ScrollView>

      <HelpModal 
        visible={helpModalVisible} 
        onClose={() => setHelpModalVisible(false)} 
        request={selectedRequest}
        onConfirm={confirmHelp}
      />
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
  subtitle: {
    fontSize: 15, color: colors.primary,
    fontStyle: 'italic', textAlign: 'center', paddingVertical: 15, fontWeight: '500'
  },
  tabBar: {
    flexDirection: 'row', marginHorizontal: 20,
    backgroundColor: colors.white, borderRadius: 25,
    padding: 4, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 20 },
  activeTab: { backgroundColor: colors.primary },
  tabText: { color: colors.textSecondary, fontWeight: '600' },
  activeTabText: { color: colors.white },
  scrollContent: { padding: 20, paddingBottom: 40 },
  infoBox: {
    flexDirection: 'row', backgroundColor: '#F3E5F5',
    padding: 16, borderRadius: 12, marginBottom: 20, alignItems: 'center',
    borderWidth: 1, borderColor: '#EAD3E8'
  },
  infoTitle: { fontSize: 14, fontWeight: 'bold', color: colors.primary, marginBottom: 4 },
  infoText: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  requestCard: {
    backgroundColor: colors.white, borderRadius: 16,
    padding: 20, marginBottom: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  requestTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  requestText: { flex: 1, marginLeft: 10, fontSize: 15, color: colors.textPrimary, lineHeight: 22, fontWeight: '500' },
  requestFooter: {
    flexDirection: 'row', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16,
  },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', marginRight: 12, backgroundColor: '#E8F5E9', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8 },
  verifiedText: { color: '#2E7D32', fontSize: 11, fontWeight: '700', marginLeft: 3 },
  supportersRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  supportersText: { marginLeft: 4, fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  helpBtn: {
    backgroundColor: colors.primary, paddingHorizontal: 16,
    paddingVertical: 10, borderRadius: 20, flexDirection: 'row', alignItems: 'center'
  },
  helpBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 13 },
  askLabel: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  askNote: { fontSize: 14, color: colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  textInput: {
    backgroundColor: colors.white, borderRadius: 16,
    padding: 20, minHeight: 140, fontSize: 16,
    borderWidth: 1, borderColor: colors.border,
    marginBottom: 20, color: colors.textPrimary,
  },
  securityNoteBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDF5FB', padding: 14, borderRadius: 12, marginBottom: 24 },
  securityNoteBoxText: { flex: 1, marginLeft: 10, fontSize: 12, color: colors.secondary, lineHeight: 18 },
  primaryBtn: {
    backgroundColor: colors.accent, paddingVertical: 16,
    borderRadius: 30, alignItems: 'center',
    shadowColor: colors.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  primaryBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },
  successBox: { alignItems: 'center', paddingVertical: 40 },
  successIcon: { fontSize: 60, marginBottom: 15 },
  successTitle: {
    fontSize: 22, fontWeight: '700', color: colors.textPrimary,
    textAlign: 'center', marginBottom: 12,
  },
  successDesc: {
    fontSize: 15, color: colors.textSecondary, textAlign: 'center',
    lineHeight: 24, marginBottom: 30, paddingHorizontal: 10
  },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  modalSubtitle: { fontSize: 15, color: colors.textSecondary, marginBottom: 12 },
  requestPreview: { flexDirection: 'row', backgroundColor: colors.white, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 24 },
  requestPreviewText: { flex: 1, marginLeft: 10, fontSize: 15, color: colors.textPrimary, fontStyle: 'italic', lineHeight: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 16 },
  processStep: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20, backgroundColor: colors.white, padding: 16, borderRadius: 12 },
  processInfo: { flex: 1, marginLeft: 12 },
  processTitle: { fontSize: 15, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 4 },
  processDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  secondaryBtn: { paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  secondaryBtnText: { color: colors.textSecondary, fontWeight: '600', fontSize: 15 },
});
