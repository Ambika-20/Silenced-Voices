import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, TextInput, Alert, KeyboardAvoidingView, Platform, Modal
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// ─── Data ────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  {
    id: '1', label: 'Self-Love', icon: 'heart-outline', color: '#FBE4F0',
    modules: [
      { id: 'm1', title: 'Healing Your Inner Child', format: 'text', desc: 'A gentle guide to reconnecting with the child inside you.' },
      { id: 'm2', title: 'Daily Affirmations for Survivors', format: 'audio', desc: 'Voice-guided affirmations to start your day with love.' },
      { id: 'm3', title: 'Body Positivity & Self-Worth', format: 'text', desc: 'Understanding your value beyond appearance.' },
    ],
  },
  {
    id: '2', label: 'Self-Defense', icon: 'shield-checkmark-outline', color: '#EAD3E8',
    modules: [
      { id: 'm4', title: 'Basic Self-Defense Moves', format: 'video', desc: 'Simple, effective techniques you can practice at home.' },
      { id: 'm5', title: 'De-escalation Techniques', format: 'text', desc: 'How to diffuse danger before it escalates.' },
    ],
  },
  {
    id: '3', label: 'Psychology', icon: 'brain-outline', color: '#D4ECD4',
    modules: [
      { id: 'm6', title: 'Understanding Trauma Responses', format: 'text', desc: 'Why your body and mind react the way they do.' },
      { id: 'm7', title: 'Coping with Anxiety & Panic', format: 'audio', desc: 'Breathing and grounding exercises for difficult moments.' },
      { id: 'm8', title: 'Setting Healthy Boundaries', format: 'text', desc: 'You are allowed to say no. Here is how.' },
    ],
  },
  {
    id: '4', label: 'Human Rights', icon: 'globe-outline', color: '#C5D5E8',
    modules: [
      { id: 'm9', title: 'Your Fundamental Rights', format: 'text', desc: 'What you are entitled to as a human being, everywhere in the world.' },
      { id: 'm10', title: 'How to Report Violations', format: 'text', desc: 'Safe channels for reporting abuse and seeking justice.' },
    ],
  },
  {
    id: '5', label: 'Law & Rights for Women', icon: 'document-text-outline', color: '#F9E4B7',
    modules: [
      { id: 'm11', title: 'Domestic Violence Laws by Region', format: 'text', desc: 'Know what legal protections exist for you in your country.' },
      { id: 'm12', title: 'Divorce & Custody Rights', format: 'text', desc: 'Understanding your legal rights as a mother or spouse.' },
      { id: 'm13', title: 'Workplace Harassment Laws', format: 'text', desc: 'What constitutes harassment and how to act on it.' },
    ],
  },
];

const FORMAT_ICON = { text: 'document-text-outline', audio: 'mic-outline', video: 'videocam-outline' };
const FORMAT_COLOR = { text: '#E3F2FD', audio: '#F3E5F5', video: '#E8F5E9' };

// ─── Teach Modal ─────────────────────────────────────────────────────────────

function TeachModal({ visible, onClose, initialCategory }) {
  const [format, setFormat] = useState('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const submit = () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please provide a title for your teaching module.');
      return;
    }
    Alert.alert(
      'Submitted for Review',
      'Thank you, Sister! Your knowledge has been sent for AI moderation to ensure safety before being published to the community.',
      [{ text: 'OK', onPress: onClose }]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Teach a Sister 🌱</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalSubtitle}>
              Share your knowledge to help others grow stronger. 
              {initialCategory ? ` Contributing to: ${initialCategory}` : ' Please select a category.'}
            </Text>

            <Text style={styles.label}>Select Format</Text>
            <View style={styles.formatTabs}>
              <TouchableOpacity style={[styles.formatTab, format === 'text' && styles.formatTabActive]} onPress={() => setFormat('text')}>
                <Ionicons name="document-text" size={18} color={format === 'text' ? colors.primary : colors.textSecondary} />
                <Text style={[styles.formatTabText, format === 'text' && styles.formatTabTextActive]}>Text Guide</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.formatTab, format === 'audio' && styles.formatTabActive]} onPress={() => setFormat('audio')}>
                <Ionicons name="mic" size={18} color={format === 'audio' ? colors.primary : colors.textSecondary} />
                <Text style={[styles.formatTabText, format === 'audio' && styles.formatTabTextActive]}>Voice Note</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.formatTab, format === 'video' && styles.formatTabActive]} onPress={() => setFormat('video')}>
                <Ionicons name="videocam" size={18} color={format === 'video' ? colors.primary : colors.textSecondary} />
                <Text style={[styles.formatTabText, format === 'video' && styles.formatTabTextActive]}>Video</Text>
              </TouchableOpacity>
            </View>

            {format === 'audio' && (
              <View style={styles.securityNote}>
                <Ionicons name="lock-closed" size={16} color={colors.secondary} />
                <Text style={styles.securityNoteText}>Your voice will be digitally altered for safety.</Text>
              </View>
            )}
            
            {format === 'video' && (
              <View style={styles.securityNote}>
                <Ionicons name="lock-closed" size={16} color={colors.secondary} />
                <Text style={styles.securityNoteText}>Your face will be automatically blurred to preserve anonymity.</Text>
              </View>
            )}

            <Text style={styles.label}>Title of your lesson</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5 Grounding Techniques"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
            />

            {format === 'text' && (
              <>
                <Text style={styles.label}>Content</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Share your wisdom..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  value={content}
                  onChangeText={setContent}
                />
              </>
            )}

            <View style={styles.safetyBox}>
              <Text style={styles.safetyBoxTitle}>Strict Rule</Text>
              <Text style={styles.safetyBoxText}>Only educational content is allowed. Hate speech or inappropriate uploads will be auto-filtered.</Text>
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={submit}>
              <Text style={styles.submitBtnText}>Submit for Moderation</Text>
              <Ionicons name="shield-checkmark" size={18} color={colors.white} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Module Detail ────────────────────────────────────────────────────────────

function ModuleDetail({ module, onBack, onTeach }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{module.title}</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={[styles.formatBadge, { backgroundColor: FORMAT_COLOR[module.format] }]}>
          <Ionicons name={FORMAT_ICON[module.format]} size={18} color={colors.textPrimary} />
          <Text style={styles.formatText}>{module.format.toUpperCase()} FORMAT</Text>
        </View>
        <Text style={styles.moduleDetailTitle}>{module.title}</Text>
        <Text style={styles.moduleDetailDesc}>{module.desc}</Text>

        {module.format === 'audio' && (
          <View style={styles.playerBox}>
            <Ionicons name="mic" size={30} color={colors.white} />
            <Text style={styles.playerText}>Voice masked for anonymity. Tap to listen.</Text>
            <TouchableOpacity style={styles.playBtn} onPress={() => Alert.alert('Audio', 'Voice-masked audio would play here in the full app.')}>
              <Ionicons name="play" size={22} color={colors.secondary} />
            </TouchableOpacity>
          </View>
        )}

        {module.format === 'video' && (
          <View style={styles.videoBox}>
            <Ionicons name="videocam" size={36} color={colors.white} />
            <Text style={styles.playerText}>Face-blurred video. Tap to watch.</Text>
            <TouchableOpacity style={styles.playBtn} onPress={() => Alert.alert('Video', 'Face-blurred video would play here in the full app.')}>
              <Ionicons name="play" size={22} color={colors.secondary} />
            </TouchableOpacity>
          </View>
        )}

        {module.format === 'text' && (
          <View style={styles.textContent}>
            <Text style={styles.textBody}>
              This is where the full guide content would appear. Written by sisters, reviewed for safety, and shared with love.{'\n\n'}
              Every word here was written with you in mind. You deserve to have this knowledge. Knowledge is protection. Knowledge is power. And now — it belongs to you. 🌸{'\n\n'}
              Remember: You are not alone. There are thousands of sisters who have walked this road before you, and thousands more walking beside you right now.
            </Text>
          </View>
        )}

        <View style={styles.teachBox}>
          <Text style={styles.teachTitle}>Do you have knowledge to share?</Text>
          <Text style={styles.teachDesc}>Sisters can also contribute to this category. All submissions are reviewed before being posted.</Text>
          <TouchableOpacity style={styles.teachBtn} onPress={onTeach}>
            <Ionicons name="add-circle-outline" size={18} color={colors.white} />
            <Text style={styles.teachBtnText}>Contribute to this Category</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Category Screen ─────────────────────────────────────────────────────────

function CategoryScreen({ category, onBack, onTeach }) {
  const [selectedModule, setSelectedModule] = useState(null);

  if (selectedModule) {
    return <ModuleDetail module={selectedModule} onBack={() => setSelectedModule(null)} onTeach={() => onTeach(category.label)} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{category.label}</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={category.modules}
        keyExtractor={m => m.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.moduleCard} onPress={() => setSelectedModule(item)}>
            <View style={[styles.formatIcon, { backgroundColor: FORMAT_COLOR[item.format] }]}>
              <Ionicons name={FORMAT_ICON[item.format]} size={22} color={colors.textPrimary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.moduleTitle}>{item.title}</Text>
              <Text style={styles.moduleDesc}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
        ListHeaderComponent={
          <View style={styles.categoryBanner}>
            <Text style={styles.categoryBannerText}>A space to grow stronger together. 🌱</Text>
          </View>
        }
      />
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function LearnWithLoveScreen({ navigation }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [teachModalVisible, setTeachModalVisible] = useState(false);
  const [teachCategory, setTeachCategory] = useState(null);

  const handleTeach = (category = null) => {
    setTeachCategory(category);
    setTeachModalVisible(true);
  };

  if (selectedCategory) {
    return (
      <>
        <CategoryScreen category={selectedCategory} onBack={() => setSelectedCategory(null)} onTeach={handleTeach} />
        <TeachModal visible={teachModalVisible} onClose={() => setTeachModalVisible(false)} initialCategory={teachCategory} />
      </>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Learn with Love</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={CATEGORIES}
        keyExtractor={c => c.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.introBanner}>
              <Text style={styles.introTitle}>A Secret Learning Space 📚</Text>
              <Text style={styles.introDesc}>
                "A space to grow stronger together." Share and receive knowledge peer-to-peer. All content is voluntary, reviewed, and safe.
              </Text>
            </View>
            <View style={styles.safetyNote}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.secondary} />
              <Text style={styles.safetyText}>Only educational content. AI moderation active. Hate speech auto-filtered.</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryCard, { borderLeftColor: item.color, borderLeftWidth: 5 }]}
            onPress={() => setSelectedCategory(item)}
          >
            <View style={[styles.catIconWrap, { backgroundColor: item.color }]}>
              <Ionicons name={item.icon} size={26} color={colors.textPrimary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.catLabel}>{item.label}</Text>
              <Text style={styles.catCount}>{item.modules.length} modules available</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity style={styles.teachCTA} onPress={() => handleTeach(null)}>
            <Ionicons name="add-circle-outline" size={22} color={colors.white} />
            <Text style={styles.teachCTAText}>I want to Teach a Sister</Text>
          </TouchableOpacity>
        }
      />

      <TeachModal visible={teachModalVisible} onClose={() => setTeachModalVisible(false)} initialCategory={teachCategory} />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 18, backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, flex: 1, textAlign: 'center' },
  introBanner: {
    backgroundColor: colors.primary, borderRadius: 16, padding: 20, marginBottom: 15,
  },
  introTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  introDesc: { fontSize: 14, color: colors.textPrimary, lineHeight: 22 },
  safetyNote: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F3E5F5', borderRadius: 10, padding: 12, marginBottom: 20,
  },
  safetyText: { flex: 1, marginLeft: 8, fontSize: 13, color: colors.textSecondary },
  categoryCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
    borderRadius: 14, padding: 18, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  catIconWrap: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  catLabel: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  catCount: { fontSize: 12, color: colors.textSecondary },
  teachCTA: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.secondary, borderRadius: 25, padding: 16, marginTop: 10,
  },
  teachCTAText: { color: colors.white, fontWeight: 'bold', fontSize: 16, marginLeft: 8 },
  moduleCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
    borderRadius: 14, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  formatIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  moduleTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 4 },
  moduleDesc: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  categoryBanner: {
    backgroundColor: colors.background, borderRadius: 10, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  categoryBannerText: { fontSize: 14, color: colors.textSecondary, fontStyle: 'italic', textAlign: 'center' },
  formatBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginBottom: 16,
  },
  formatText: { marginLeft: 6, fontSize: 11, fontWeight: '700', color: colors.textPrimary },
  moduleDetailTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
  moduleDetailDesc: { fontSize: 15, color: colors.textSecondary, lineHeight: 24, marginBottom: 24 },
  playerBox: {
    backgroundColor: colors.secondary, borderRadius: 16, padding: 20,
    alignItems: 'center', marginBottom: 20,
  },
  videoBox: {
    backgroundColor: colors.textPrimary, borderRadius: 16, padding: 20,
    alignItems: 'center', marginBottom: 20,
  },
  playerText: { color: colors.white, marginTop: 8, marginBottom: 12, textAlign: 'center', fontSize: 13 },
  playBtn: {
    backgroundColor: colors.white, width: 48, height: 48,
    borderRadius: 24, justifyContent: 'center', alignItems: 'center',
  },
  textContent: {
    backgroundColor: colors.white, borderRadius: 16, padding: 20, marginBottom: 20,
    borderLeftWidth: 4, borderLeftColor: colors.primary,
  },
  textBody: { fontSize: 15, color: colors.textPrimary, lineHeight: 28 },
  teachBox: {
    backgroundColor: '#F3E5F5', borderRadius: 16, padding: 20, marginBottom: 20,
  },
  teachTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  teachDesc: { fontSize: 13, color: colors.textSecondary, marginBottom: 14, lineHeight: 20 },
  teachBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.secondary, borderRadius: 20, padding: 12,
  },
  teachBtnText: { color: colors.white, fontWeight: 'bold', marginLeft: 8 },
  
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  modalSubtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 8, marginTop: 10 },
  formatTabs: { flexDirection: 'row', marginBottom: 16 },
  formatTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: colors.background, marginRight: 8, borderWidth: 1, borderColor: colors.border },
  formatTabActive: { backgroundColor: '#F3E5F5', borderColor: colors.primary },
  formatTabText: { fontSize: 13, color: colors.textSecondary, marginLeft: 6, fontWeight: '500' },
  formatTabTextActive: { color: colors.primary, fontWeight: '700' },
  securityNote: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDF5FB', padding: 12, borderRadius: 10, marginBottom: 16 },
  securityNoteText: { fontSize: 12, color: colors.secondary, marginLeft: 8, flex: 1 },
  input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, fontSize: 15, color: colors.textPrimary, marginBottom: 16 },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  safetyBox: { backgroundColor: '#FFF3E0', padding: 16, borderRadius: 12, marginBottom: 24 },
  safetyBoxTitle: { fontSize: 14, fontWeight: 'bold', color: '#E65100', marginBottom: 4 },
  safetyBoxText: { fontSize: 12, color: '#E65100', lineHeight: 18 },
  submitBtn: { flexDirection: 'row', backgroundColor: colors.accent, paddingVertical: 16, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  submitBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },
});
