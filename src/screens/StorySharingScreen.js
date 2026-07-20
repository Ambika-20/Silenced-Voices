import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ScrollView, Modal, PanResponder
} from 'react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import Svg, { Path } from 'react-native-svg';

const PROMPTS = [
  '"The day I felt invisible..."',
  '"The thing I never told anyone..."',
  '"The moment I realized I was stronger than I thought..."',
  '"If silence could speak, it would say..."',
];

const TAG_COLORS = {
  'Courage': '#FBE4F0', 'Grief': '#E0ECF8', 'Healing': '#E8F5E9',
  'Anger': '#FFF3E0', 'Hope': '#F3E5F5', 'Love': '#FCE4EC',
};

// Component for rendering an SVG drawing
const DrawingCanvas = ({ onDrawChange }) => {
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState('');

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPath(`M${locationX},${locationY}`);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPath((prev) => `${prev} L${locationX},${locationY}`);
      },
      onPanResponderRelease: () => {
        setPaths((prev) => [...prev, currentPath]);
        onDrawChange([...paths, currentPath]);
        setCurrentPath('');
      }
    })
  ).current;

  return (
    <View style={styles.canvasContainer} {...panResponder.panHandlers}>
      <Svg style={StyleSheet.absoluteFill}>
        {paths.map((p, i) => (
          <Path key={i} d={p} stroke={colors.primary} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {currentPath ? (
          <Path d={currentPath} stroke={colors.primary} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
      </Svg>
    </View>
  );
};

export default function StorySharingScreen({ navigation }) {
  const { stories, setStories, user, mutedUsers, setMutedUsers } = useApp();
  const [newStory, setNewStory] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentingOn, setCommentingOn] = useState(null);
  const [promptIdx, setPromptIdx] = useState(0);
  const [showCompose, setShowCompose] = useState(false);
  const [shareFormat, setShareFormat] = useState('text'); // text, voice, drawing, image

  // Modals
  const [showMuteModal, setShowMuteModal] = useState(false);
  const [targetMuteAuthor, setTargetMuteAuthor] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);

  // Audio state
  const [recording, setRecording] = useState();
  const [audioUri, setAudioUri] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState();

  // Image & Canvas State
  const [imageUri, setImageUri] = useState(null);
  const [drawingPaths, setDrawingPaths] = useState([]);

  useEffect(() => {
    return sound ? () => sound.unloadAsync() : undefined;
  }, [sound]);

  const toggleLike = (id) => {
    setStories(stories.map(s =>
      s.id === id ? { ...s, likes: s.liked ? s.likes - 1 : s.likes + 1, liked: !s.liked } : s
    ));
  };

  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    setRecording(undefined);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setAudioUri(uri);
  };

  const playAudio = async (uri) => {
    if (isPlaying) {
      if (sound) await sound.stopAsync();
      setIsPlaying(false);
      return;
    }
    const { sound: newSound } = await Audio.Sound.createAsync({ uri });
    setSound(newSound);
    setIsPlaying(true);
    await newSound.playAsync();
    newSound.setOnPlaybackStatusUpdate(status => {
      if (status.didJustFinish) setIsPlaying(false);
    });
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setShareFormat('image');
    }
  };

  const postStory = () => {
    if (shareFormat === 'text' && !newStory.trim()) return;
    if (shareFormat === 'voice' && !audioUri) return;
    if (shareFormat === 'drawing' && drawingPaths.length === 0) return;
    if (shareFormat === 'image' && !imageUri) return;
    
    // Simulate AI Moderation
    const forbiddenWords = ['hate', 'kill', 'die', 'ugly'];
    const isFlagged = shareFormat === 'text' && forbiddenWords.some(w => newStory.toLowerCase().includes(w));
    if (isFlagged) {
      Alert.alert('Content Flagged', 'Our automated system detected potentially harmful words.');
      return;
    }

    const payload = {
      id: Date.now().toString(),
      author: user?.id || 'Anonymous Sister',
      type: shareFormat,
      content: newStory,
      audioUri: shareFormat === 'voice' ? audioUri : null,
      imageUri: shareFormat === 'image' ? imageUri : null,
      drawingPaths: shareFormat === 'drawing' ? drawingPaths : null,
      likes: 0, liked: false, tag: 'Healing', comments: [], reported: false,
    };

    setStories([payload, ...stories]);
    setNewStory('');
    setAudioUri(null);
    setImageUri(null);
    setDrawingPaths([]);
    setShowCompose(false);
  };

  const deleteStory = () => {
    if (targetDeleteId) {
      setStories(stories.filter(s => s.id !== targetDeleteId));
    }
    setShowDeleteModal(false);
  };

  const confirmMute = () => {
    if (targetMuteAuthor && !mutedUsers.includes(targetMuteAuthor)) {
      setMutedUsers([...mutedUsers, targetMuteAuthor]);
    }
    setShowMuteModal(false);
  };

  const addComment = (storyId) => {
    const message = commentText.trim();
    if (!message) return;
    setStories(stories.map(story => story.id === storyId
      ? { ...story, comments: [...(story.comments || []), { id: Date.now(), text: message, author: user?.id || 'Sister' }] }
      : story));
    setCommentText('');
    setCommentingOn(null);
  };

  const renderStory = ({ item }) => {
    const visibleComments = (item.comments || []).filter(c => !mutedUsers.includes(c.author));
    const isMine = item.author === user?.id;
    
    return (
      <View style={styles.storyCard}>
        <View style={styles.storyTop}>
          <View style={[styles.tagBadge, { backgroundColor: TAG_COLORS[item.tag] || '#F3E5F5' }]}>
            <Text style={styles.tagText}>{item.tag}</Text>
          </View>
          <Text style={styles.authorText}>{item.author}</Text>
        </View>

        {/* Content Type Rendering */}
        {item.type === 'voice' && (
           <View style={styles.audioPlayer}>
              <TouchableOpacity onPress={() => playAudio(item.audioUri)} style={styles.playBtn}>
                <Ionicons name="play" size={20} color={colors.white} />
              </TouchableOpacity>
              <View style={styles.waveform}>
                 <Ionicons name="pulse" size={24} color={colors.secondary} />
                 <Text style={{marginLeft: 8, color: colors.textSecondary, fontSize: 12}}>Anonymized Voice Note</Text>
              </View>
           </View>
        )}
        {item.type === 'image' && (
          <Image source={{uri: item.imageUri}} style={styles.storyImage} resizeMode="cover" />
        )}
        {item.type === 'drawing' && item.drawingPaths && (
          <View style={styles.renderedDrawing}>
             <Svg style={StyleSheet.absoluteFill}>
               {item.drawingPaths.map((p, i) => (
                 <Path key={i} d={p} stroke={colors.primary} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
               ))}
             </Svg>
          </View>
        )}
        {(item.type === 'text' || !item.type) && (
          <Text style={styles.storyContent}>{item.content}</Text>
        )}

        <View style={styles.storyActions}>
          <TouchableOpacity style={styles.likeBtn} onPress={() => toggleLike(item.id)}>
            <Ionicons name={item.liked ? 'heart' : 'heart-outline'} size={22} color={item.liked ? '#E91E63' : colors.textSecondary} />
            <Text style={[styles.likeCount, item.liked && { color: '#E91E63' }]}>{item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIcon} onPress={() => setCommentingOn(commentingOn === item.id ? null : item.id)}>
            <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.commentCount}>{visibleComments.length}</Text>
          </TouchableOpacity>
          
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {isMine ? (
              <TouchableOpacity style={styles.reportBtn} onPress={() => { setTargetDeleteId(item.id); setShowDeleteModal(true); }}>
                <Ionicons name="trash-outline" size={20} color={colors.error} />
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity style={styles.reportBtn} onPress={() => { setTargetMuteAuthor(item.author); setShowMuteModal(true); }}>
                  <Ionicons name="volume-mute-outline" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.reportBtn, { marginLeft: 12 }]} onPress={() => Alert.alert('Reported', 'Our team will review this.')}>
                  <Ionicons name="flag-outline" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
        
        {/* Comments List */}
        {visibleComments.length > 0 && (
          <View style={styles.commentsList}>
            {visibleComments.map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                 <Text style={styles.commentAuthor}>{comment.author}: </Text>
                 <Text style={styles.commentText}>“{comment.text}” 💖</Text>
              </View>
            ))}
          </View>
        )}

        {commentingOn === item.id && (
          <View style={styles.commentComposer}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Leave a supportive message..."
              placeholderTextColor={colors.textSecondary}
              style={styles.commentInput}
              maxLength={240}
            />
            <TouchableOpacity onPress={() => addComment(item.id)} style={styles.commentSend}>
              <Ionicons name="send" size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sanctuary Stories</Text>
        <TouchableOpacity onPress={() => setShowCompose(!showCompose)} style={styles.addBtn}>
          <Ionicons name={showCompose ? 'close' : 'add'} size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Welcoming Page Message */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeTitle}>You are safe here.</Text>
        <Text style={styles.welcomeText}>Share your pain, your healing, or your silence.</Text>
      </View>

      {/* Prompt banner */}
      <TouchableOpacity style={styles.promptBanner} onPress={() => setPromptIdx((promptIdx + 1) % PROMPTS.length)}>
        <View style={styles.promptIconBg}>
           <Ionicons name="sparkles" size={18} color={colors.secondary} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.promptLabel}>Writing Prompt</Text>
          <Text style={styles.promptText}>{PROMPTS[promptIdx]}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </TouchableOpacity>

      {showCompose && (
        <View style={styles.composeBox}>
          <View style={styles.formatTabs}>
            <TouchableOpacity style={[styles.formatTab, shareFormat === 'text' && styles.formatTabActive]} onPress={() => setShareFormat('text')}>
              <Ionicons name="text-outline" size={18} color={shareFormat === 'text' ? colors.primary : colors.textSecondary} />
              <Text style={[styles.formatTabText, shareFormat === 'text' && styles.formatTabTextActive]}>Write</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.formatTab, shareFormat === 'voice' && styles.formatTabActive]} onPress={() => setShareFormat('voice')}>
              <Ionicons name="mic-outline" size={18} color={shareFormat === 'voice' ? colors.primary : colors.textSecondary} />
              <Text style={[styles.formatTabText, shareFormat === 'voice' && styles.formatTabTextActive]}>Voice</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.formatTab, (shareFormat === 'drawing' || shareFormat === 'image') && styles.formatTabActive]} onPress={() => setShareFormat('drawing')}>
              <Ionicons name="color-palette-outline" size={18} color={(shareFormat === 'drawing' || shareFormat === 'image') ? colors.primary : colors.textSecondary} />
              <Text style={[styles.formatTabText, (shareFormat === 'drawing' || shareFormat === 'image') && styles.formatTabTextActive]}>Draw / Image</Text>
            </TouchableOpacity>
          </View>

          {shareFormat === 'text' && (
            <TextInput
              style={styles.composeInput} placeholder="Your story is safe with us..."
              placeholderTextColor="#C9B8D0" value={newStory} onChangeText={setNewStory} multiline
            />
          )}

          {shareFormat === 'voice' && (
            <View style={styles.voiceRecordBox}>
              <TouchableOpacity
                style={[styles.recordBtn, recording && styles.recordingActive]}
                onPress={recording ? stopRecording : startRecording}
              >
                <Ionicons name={recording ? "square" : "mic"} size={28} color={colors.white} />
              </TouchableOpacity>
              <Text style={styles.simulatedText}>
                {recording ? 'Recording... Tap to stop' : audioUri ? 'Recording saved. Ready to post.' : 'Tap to start recording'}
              </Text>
            </View>
          )}

          {(shareFormat === 'drawing' || shareFormat === 'image') && (
            <View style={styles.canvasWrapper}>
              {shareFormat === 'image' && imageUri ? (
                <Image source={{uri: imageUri}} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <DrawingCanvas onDrawChange={(paths) => setDrawingPaths(paths)} />
              )}
              
              <View style={styles.canvasActions}>
                <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
                  <Ionicons name="image" size={16} color={colors.white} />
                  <Text style={{color: colors.white, marginLeft: 6, fontSize: 12, fontWeight: 'bold'}}>Upload Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cameraBtn} onPress={() => { setShareFormat('drawing'); setImageUri(null); setDrawingPaths([]); }}>
                  <Ionicons name="refresh" size={16} color={colors.white} />
                  <Text style={{color: colors.white, marginLeft: 6, fontSize: 12, fontWeight: 'bold'}}>Clear Canvas</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.postBtn} onPress={postStory}>
            <Ionicons name="send" size={18} color={colors.white} />
            <Text style={styles.postBtnText}>Share Anonymously</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={stories.filter(s => !mutedUsers.includes(s.author))}
        keyExtractor={item => item.id}
        renderItem={renderStory}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Web-Safe Mute Modal */}
      <Modal transparent visible={showMuteModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="volume-mute" size={40} color={colors.textSecondary} />
            <Text style={styles.modalTitle}>Mute Sister?</Text>
            <Text style={styles.modalBody}>You will no longer see posts or comments from {targetMuteAuthor}. They will not be notified.</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowMuteModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={confirmMute}>
                <Text style={styles.modalConfirmText}>Mute</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Modal */}
      <Modal transparent visible={showDeleteModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="trash" size={40} color={colors.error} />
            <Text style={styles.modalTitle}>Delete Story?</Text>
            <Text style={styles.modalBody}>Are you sure you want to delete your story permanently?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowDeleteModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirmBtn, {backgroundColor: colors.error}]} onPress={deleteStory}>
                <Text style={styles.modalConfirmText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  addBtn: { backgroundColor: colors.accent, padding: 6, borderRadius: 20 },
  welcomeBanner: { padding: 20, backgroundColor: '#FDF5FB', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border },
  welcomeTitle: { fontSize: 18, fontWeight: '700', color: colors.primary, marginBottom: 6 },
  welcomeText: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  promptBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  promptIconBg: { backgroundColor: '#F3E5F5', padding: 8, borderRadius: 12 },
  promptLabel: { fontSize: 12, fontWeight: '600', color: colors.secondary, marginBottom: 2 },
  promptText: { fontSize: 14, color: colors.textPrimary, fontStyle: 'italic' },
  composeBox: { backgroundColor: colors.white, padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  formatTabs: { flexDirection: 'row', marginBottom: 12 },
  formatTab: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, marginRight: 8, backgroundColor: colors.background },
  formatTabActive: { backgroundColor: '#F3E5F5' },
  formatTabText: { fontSize: 13, color: colors.textSecondary, marginLeft: 6, fontWeight: '500' },
  formatTabTextActive: { color: colors.primary, fontWeight: '700' },
  composeInput: { backgroundColor: colors.background, borderRadius: 14, padding: 16, minHeight: 120, fontSize: 15, color: colors.textPrimary, textAlignVertical: 'top', marginBottom: 16 },
  
  voiceRecordBox: { backgroundColor: colors.background, borderRadius: 14, padding: 30, alignItems: 'center', marginBottom: 16 },
  recordBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  recordingActive: { backgroundColor: colors.error },
  
  canvasWrapper: { height: 250, backgroundColor: colors.background, borderRadius: 14, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  canvasContainer: { flex: 1, backgroundColor: '#FFF' },
  previewImage: { flex: 1, width: '100%' },
  canvasActions: { flexDirection: 'row', position: 'absolute', bottom: 10, right: 10, gap: 10 },
  cameraBtn: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  
  postBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent, paddingVertical: 14, borderRadius: 25 },
  postBtnText: { color: colors.white, fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
  
  list: { padding: 16, paddingBottom: 40 },
  storyCard: { backgroundColor: colors.white, borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  storyTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  tagBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginRight: 10 },
  tagText: { fontSize: 11, fontWeight: '700', color: colors.textPrimary },
  authorText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  storyContent: { fontSize: 15, color: colors.textPrimary, lineHeight: 24, marginBottom: 16 },
  storyImage: { width: '100%', height: 200, borderRadius: 12, marginBottom: 16 },
  renderedDrawing: { width: '100%', height: 200, backgroundColor: '#FAFAFA', borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  audioPlayer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: 30, padding: 8, marginBottom: 16 },
  playBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', paddingLeft: 4 },
  waveform: { flexDirection: 'row', alignItems: 'center', marginLeft: 12 },
  
  storyActions: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
  likeBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  likeCount: { marginLeft: 6, color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  actionIcon: { marginRight: 'auto', flexDirection: 'row', alignItems: 'center' },
  commentCount: { color: colors.textSecondary, fontSize: 14, marginLeft: 6, fontWeight: '600' },
  reportBtn: { padding: 4 },
  
  commentsList: { marginTop: 16, backgroundColor: colors.background, borderRadius: 12, padding: 12 },
  commentItem: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  commentAuthor: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  commentText: { fontSize: 13, color: colors.textSecondary, fontStyle: 'italic' },
  commentComposer: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  commentInput: { flex: 1, backgroundColor: colors.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: colors.textPrimary, fontSize: 14 },
  commentSend: { backgroundColor: colors.secondary, width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },

  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalBox: { backgroundColor: colors.white, padding: 24, borderRadius: 20, width: '85%', alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 12, marginBottom: 8 },
  modalBody: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  modalActions: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', gap: 12 },
  modalCancelBtn: { flex: 1, backgroundColor: colors.background, paddingVertical: 12, borderRadius: 20, alignItems: 'center' },
  modalCancelText: { color: colors.textSecondary, fontWeight: 'bold' },
  modalConfirmBtn: { flex: 1, backgroundColor: colors.textSecondary, paddingVertical: 12, borderRadius: 20, alignItems: 'center' },
  modalConfirmText: { color: colors.white, fontWeight: 'bold' }
});
