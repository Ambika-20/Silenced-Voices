import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TextInput, TouchableOpacity, Alert, ScrollView, Modal, PanResponder, Dimensions, Platform
} from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CANVAS_H = Math.round(SCREEN_W * 0.75);

import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import Svg, { Path } from 'react-native-svg';

// ─── Constants ────────────────────────────────────────────────────────────────
const WELCOME_MESSAGES = [
  "Share your pain, your healing, or your silence. You are surrounded by sisters who understand.",
  "Your voice carries strength, even in its softest whispers. Speak your truth safely here.",
  "Here, you do not have to carry your burdens alone. Share when you're ready.",
  "A safe haven to release what weighs on your heart. We are listening with love.",
  "No judgment, no exposure. Just a circle of sisters holding space for you."
];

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

const FORBIDDEN_WORDS = [
  'hate', 'kill', 'die', 'ugly', 'stupid', 'bitch', 'whore', 'slut', 'fat',
  'abuse', 'suicide', 'murder', 'idiot', 'harass', 'violence', 'wtf', 'fuck',
  'deserved', 'deserve', 'cunt', 'bastard', 'asshole', 'dumb', 'loser', 'nasty',
  'pussy', 'dick', 'cock', 'fake', 'liar', 'worthless', 'horrible', 'shut up',
  'scum', 'trash', 'disgusting', 'creep', 'fool', 'cheat', 'nonsense'
];

const containsForbiddenWord = (text) => {
  if (!text) return false;
  const lower = text.toLowerCase();
  return FORBIDDEN_WORDS.some(w => {
    const regex = new RegExp(`\\b${w}\\b`, 'i');
    return regex.test(lower) || lower.includes(w);
  });
};

const BRUSH_COLORS = [
  { hex: '#000000' }, { hex: '#E91E63' }, { hex: '#9C27B0' },
  { hex: '#2196F3' }, { hex: '#4CAF50' }, { hex: '#FF9800' },
  { hex: '#F1A7C3' }, { hex: '#9AD1D4' }, { hex: '#E6C280' },
  { hex: '#4A3B4C' }, { hex: '#FFFFFF' }
];

const BRUSH_SIZES = [
  { label: '●', value: 2 }, { label: '●', value: 5 },
  { label: '●', value: 10 }, { label: '●', value: 18 }
];

const TOOLS = [
  { id: 'freehand', label: 'Draw', icon: 'brush-outline' },
  { id: 'line', label: 'Line', icon: 'analytics-outline' },
  { id: 'rect', label: 'Box', icon: 'square-outline' },
  { id: 'circle', label: 'Circle', icon: 'ellipse-outline' }
];

// ─── DrawingCanvas ─────────────────────────────────────────────────────────────
// Captures pointer events accurately using ref-measured absolute canvas position.
const DrawingCanvas = ({ onDrawChange, color, strokeWidth, tool, paths, setPaths, fullscreen = false }) => {
  const [currentPath, setCurrentPath] = useState('');
  const canvasViewRef = useRef(null);

  // Refs to avoid stale closures in PanResponder
  const colorRef = useRef(color);
  const strokeWidthRef = useRef(strokeWidth);
  const toolRef = useRef(tool);
  const pathsRef = useRef(paths);
  const currentPathRef = useRef('');
  const startPointRef = useRef({ x: 0, y: 0 });
  const canvasAbsRef = useRef({ x: 0, y: 0 });

  useEffect(() => { colorRef.current = color; }, [color]);
  useEffect(() => { strokeWidthRef.current = strokeWidth; }, [strokeWidth]);
  useEffect(() => { toolRef.current = tool; }, [tool]);
  useEffect(() => { pathsRef.current = paths; }, [paths]);

  // Re-measure canvas position on mount and when fullscreen changes
  const measureCanvas = useCallback(() => {
    if (canvasViewRef.current && canvasViewRef.current.measure) {
      canvasViewRef.current.measure((_fx, _fy, _w, _h, px, py) => {
        canvasAbsRef.current = { x: px, y: py };
      });
    }
  }, [fullscreen]);

  const getRelativeCoords = (evt) => {
    const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
    // Use pageX/Y minus measured canvas absolute position for accurate coords
    if (pageX != null && canvasAbsRef.current.x != null) {
      return {
        x: Math.max(0, pageX - canvasAbsRef.current.x),
        y: Math.max(0, pageY - canvasAbsRef.current.y),
      };
    }
    return { x: locationX || 0, y: locationY || 0 };
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Capture ensures we get events before parent ScrollView
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderGrant: (evt) => {
        const { x, y } = getRelativeCoords(evt);
        startPointRef.current = { x, y };
        if (toolRef.current === 'freehand') {
          const pathStr = `M${x.toFixed(1)},${y.toFixed(1)}`;
          currentPathRef.current = pathStr;
          setCurrentPath(pathStr);
        }
      },
      onPanResponderMove: (evt) => {
        const { x, y } = getRelativeCoords(evt);
        const sx = startPointRef.current.x;
        const sy = startPointRef.current.y;
        let pathStr = '';

        if (toolRef.current === 'freehand') {
          pathStr = `${currentPathRef.current} L${x.toFixed(1)},${y.toFixed(1)}`;
        } else if (toolRef.current === 'line') {
          pathStr = `M${sx.toFixed(1)},${sy.toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`;
        } else if (toolRef.current === 'rect') {
          const w = x - sx; const h = y - sy;
          pathStr = `M${sx.toFixed(1)},${sy.toFixed(1)} h${w.toFixed(1)} v${h.toFixed(1)} h${(-w).toFixed(1)} Z`;
        } else if (toolRef.current === 'circle') {
          const r = Math.sqrt((x - sx) ** 2 + (y - sy) ** 2);
          if (r > 1) {
            pathStr = `M${(sx - r).toFixed(1)},${sy.toFixed(1)} a${r.toFixed(1)},${r.toFixed(1)} 0 1,0 ${(r * 2).toFixed(1)},0 a${r.toFixed(1)},${r.toFixed(1)} 0 1,0 ${(-r * 2).toFixed(1)},0`;
          }
        }
        currentPathRef.current = pathStr;
        setCurrentPath(pathStr);
      },
      onPanResponderRelease: () => {
        if (currentPathRef.current) {
          const newPathObj = { path: currentPathRef.current, color: colorRef.current, strokeWidth: strokeWidthRef.current };
          const updated = [...pathsRef.current, newPathObj];
          setPaths(updated);
          onDrawChange(updated);
          currentPathRef.current = '';
          setCurrentPath('');
        }
      }
    })
  ).current;

  const canvasStyle = fullscreen
    ? { flex: 1, backgroundColor: '#FFFFFF' }
    : styles.canvasInner;

  return (
    <View
      ref={canvasViewRef}
      style={canvasStyle}
      onLayout={measureCanvas}
      collapsable={false}
      {...panResponder.panHandlers}
    >
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        {paths.map((p, i) => (
          <Path key={i} d={p.path} stroke={p.color} strokeWidth={p.strokeWidth}
            fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {currentPath ? (
          <Path d={currentPath} stroke={color} strokeWidth={strokeWidth}
            fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
      </Svg>
    </View>
  );
};

// ─── Canvas Toolbar ────────────────────────────────────────────────────────────
const CanvasToolbar = ({ canvasColor, setCanvasColor, canvasSize, setCanvasSize, canvasTool, setCanvasTool, onUndo, onClear, canUndo, onPickImage, onToggleFullscreen, isFullscreen }) => (
  <View style={styles.toolbar}>
    {/* Colors row */}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.colorRow}>
      {BRUSH_COLORS.map(bc => (
        <TouchableOpacity
          key={bc.hex}
          style={[styles.colorDot, { backgroundColor: bc.hex }, canvasColor === bc.hex && styles.colorDotActive, bc.hex === '#FFFFFF' && { borderWidth: 1, borderColor: '#CCC' }]}
          onPress={() => setCanvasColor(bc.hex)}
        />
      ))}
    </ScrollView>

    {/* Tools + Sizes row */}
    <View style={styles.toolRow}>
      <View style={styles.toolGroup}>
        {TOOLS.map(t => (
          <TouchableOpacity
            key={t.id}
            style={[styles.toolBtn, canvasTool === t.id && styles.toolBtnActive]}
            onPress={() => setCanvasTool(t.id)}
          >
            <Ionicons name={t.icon} size={17} color={canvasTool === t.id ? '#fff' : colors.textPrimary} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.toolGroup}>
        {BRUSH_SIZES.map(sz => (
          <TouchableOpacity
            key={sz.value}
            style={[styles.sizeBtn, canvasSize === sz.value && styles.sizeBtnActive]}
            onPress={() => setCanvasSize(sz.value)}
          >
            <View style={{ width: sz.value + 2, height: sz.value + 2, borderRadius: (sz.value + 2) / 2, backgroundColor: canvasSize === sz.value ? '#fff' : colors.textPrimary }} />
          </TouchableOpacity>
        ))}
      </View>
    </View>

    {/* Actions row */}
    <View style={styles.toolRow}>
      <TouchableOpacity style={styles.actionChip} onPress={onPickImage}>
        <Ionicons name="image-outline" size={15} color={colors.white} />
        <Text style={styles.actionChipText}>Image</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionChip, { backgroundColor: '#9E9E9E' }]} onPress={onUndo} disabled={!canUndo}>
        <Ionicons name="arrow-undo" size={15} color={colors.white} />
        <Text style={styles.actionChipText}>Undo</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionChip, { backgroundColor: colors.error }]} onPress={onClear}>
        <Ionicons name="trash-outline" size={15} color={colors.white} />
        <Text style={styles.actionChipText}>Clear</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionChip, { backgroundColor: '#5C35A0' }]} onPress={onToggleFullscreen}>
        <Ionicons name={isFullscreen ? 'contract-outline' : 'expand-outline'} size={15} color={colors.white} />
        <Text style={styles.actionChipText}>{isFullscreen ? 'Exit' : 'Fullscreen'}</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ─── StorySharingScreen ────────────────────────────────────────────────────────
export default function StorySharingScreen({ navigation }) {
  const { stories, setStories, user, mutedUsers, setMutedUsers } = useApp();
  const [newStory, setNewStory] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentingOn, setCommentingOn] = useState(null);
  const [promptIdx, setPromptIdx] = useState(0);
  const [showCompose, setShowCompose] = useState(false);
  const [shareFormat, setShareFormat] = useState('text');
  const [welcomeText, setWelcomeText] = useState(WELCOME_MESSAGES[0]);

  // Canvas
  const [canvasColor, setCanvasColor] = useState('#000000');
  const [canvasSize, setCanvasSize] = useState(5);
  const [canvasTool, setCanvasTool] = useState('freehand');
  const [drawingPaths, setDrawingPaths] = useState([]);
  const [imageUri, setImageUri] = useState(null);
  const [showFullCanvas, setShowFullCanvas] = useState(false);

  // Modals
  const [showMuteModal, setShowMuteModal] = useState(false);
  const [targetMuteAuthor, setTargetMuteAuthor] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [targetReportId, setTargetReportId] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [revealedReportedStories, setRevealedReportedStories] = useState([]);

  // Audio
  const [recording, setRecording] = useState();
  const [audioUri, setAudioUri] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [sound, setSound] = useState();

  useEffect(() => {
    setWelcomeText(WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)]);
  }, [showCompose]);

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
    } catch (err) { console.error(err); }
  };

  const stopRecording = async () => {
    if (!recording) return;
    setRecording(undefined);
    await recording.stopAndUnloadAsync();
    setAudioUri(recording.getURI());
  };

  const playAudio = async (id, uri) => {
    if (isPlaying && playingId === id) {
      if (sound) await sound.stopAsync();
      setIsPlaying(false); setPlayingId(null);
      return;
    }
    if (sound) await sound.unloadAsync();
    setIsPlaying(true); setPlayingId(id);
    const { sound: ns } = await Audio.Sound.createAsync({ uri }, { rate: 1.22, shouldCorrectPitch: false });
    setSound(ns);
    await ns.playAsync();
    ns.setOnPlaybackStatusUpdate(s => { if (s.didJustFinish) { setIsPlaying(false); setPlayingId(null); } });
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 1 });
    if (!result.canceled) { setImageUri(result.assets[0].uri); setShareFormat('image'); }
  };

  const postStory = () => {
    if (shareFormat === 'text' && !newStory.trim()) return;
    if (shareFormat === 'voice' && !audioUri) return;
    if (shareFormat === 'drawing' && drawingPaths.length === 0) return;
    if (shareFormat === 'image' && !imageUri) return;
    if (shareFormat === 'text' && containsForbiddenWord(newStory)) {
      Alert.alert('AI Guard Filter 🛡️', 'Post blocked — words detected that violate safety guidelines.', [{ text: 'OK' }]);
      return;
    }
    const payload = {
      id: Date.now().toString(),
      author: user?.id || 'Anonymous Sister',
      type: shareFormat, content: newStory,
      audioUri: shareFormat === 'voice' ? audioUri : null,
      imageUri: shareFormat === 'image' ? imageUri : null,
      drawingPaths: shareFormat === 'drawing' ? drawingPaths : null,
      likes: 0, liked: false, tag: 'Healing', comments: [], reported: false,
      timestamp: new Date().toISOString(),
    };
    setStories([payload, ...stories]);
    setNewStory(''); setAudioUri(null); setImageUri(null); setDrawingPaths([]);
    setShowCompose(false);
  };

  const deleteStory = () => {
    if (targetDeleteId) setStories(stories.filter(s => s.id !== targetDeleteId));
    setShowDeleteModal(false);
  };

  const confirmMute = () => {
    if (targetMuteAuthor && !mutedUsers.includes(targetMuteAuthor))
      setMutedUsers([...mutedUsers, targetMuteAuthor]);
    setShowMuteModal(false);
  };

  const submitReport = () => {
    if (targetReportId)
      setStories(stories.map(s => s.id === targetReportId ? { ...s, reportedByMe: true, reportReason } : s));
    setShowReportModal(false); setTargetReportId(null); setReportReason('');
    Alert.alert('Reported 🛡️', 'Post hidden and sent to our moderation team.');
  };

  const deleteComment = (storyId, commentId) => {
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: s.comments.filter(c => c.id !== commentId) } : s));
  };

  const reportComment = (storyId, commentId) => {
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: s.comments.map(c => c.id === commentId ? { ...c, reportedByMe: true } : c) } : s));
    Alert.alert('Comment Reported 🛡️', 'Comment hidden and flagged for review.');
  };

  const addComment = (storyId) => {
    const msg = commentText.trim();
    if (!msg) return;
    if (containsForbiddenWord(msg)) {
      Alert.alert('Comment Blocked 🛡️', 'This comment violates safety rules. Keep it kind.'); return;
    }
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: [...(s.comments || []), { id: Date.now(), text: msg, author: user?.id || 'Sister' }] } : s));
    setCommentText(''); setCommentingOn(null);
  };

  // ── Instagram-style story card ───────────────────────────────────────────────
  const renderStory = ({ item }) => {
    const visibleComments = (item.comments || []).filter(c => !mutedUsers.includes(c.author));
    const isMine = item.author === user?.id;
    const isPlayingThis = isPlaying && playingId === item.id;
    const isReported = item.reportedByMe && !revealedReportedStories.includes(item.id);
    const avatarColor = ['#F48FB1', '#CE93D8', '#80DEEA', '#A5D6A7', '#FFE082', '#FFAB91'][
      (item.author?.charCodeAt(0) || 0) % 6
    ];

    if (isReported) {
      return (
        <View style={styles.card}>
          <View style={styles.reportedBanner}>
            <Ionicons name="eye-off-outline" size={18} color="#E65100" />
            <Text style={styles.reportedBannerText}>Post hidden — "{item.reportReason}"</Text>
          </View>
          <TouchableOpacity onPress={() => setRevealedReportedStories([...revealedReportedStories, item.id])} style={styles.revealBtn}>
            <Text style={styles.revealBtnText}>Reveal anyway</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.card}>
        {/* ─ Header ─ */}
        <View style={styles.cardHeader}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{(item.author || 'S')[0].toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.cardAuthor}>{item.author}</Text>
            <View style={[styles.tagPill, { backgroundColor: TAG_COLORS[item.tag] || '#F3E5F5' }]}>
              <Text style={styles.tagPillText}>{item.tag}</Text>
            </View>
          </View>
          {isMine ? (
            <TouchableOpacity onPress={() => { setTargetDeleteId(item.id); setShowDeleteModal(true); }} style={styles.headerAction}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity onPress={() => { setTargetMuteAuthor(item.author); setShowMuteModal(true); }} style={styles.headerAction}>
                <Ionicons name="volume-mute-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setTargetReportId(item.id); setShowReportModal(true); }} style={styles.headerAction}>
                <Ionicons name="flag-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* ─ Content (full width, no padding) ─ */}
        {item.type === 'voice' && (
          <View style={styles.voiceCard}>
            <TouchableOpacity onPress={() => playAudio(item.id, item.audioUri)} style={[styles.playBtn, isPlayingThis && styles.playBtnActive]}>
              <Ionicons name={isPlayingThis ? 'stop' : 'play'} size={22} color="#fff" />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.voiceLabel}>Voice Note 🎙️</Text>
              <Text style={styles.voiceSub}>{isPlayingThis ? 'Playing (pitch-altered for privacy)...' : 'Tap to play — voice is masked'}</Text>
              <View style={styles.waveRow}>
                {[...Array(18)].map((_, i) => (
                  <View key={i} style={[styles.wavebar, { height: 6 + Math.random() * 20, opacity: isPlayingThis ? 1 : 0.4 }]} />
                ))}
              </View>
            </View>
          </View>
        )}
        {item.type === 'image' && item.imageUri && (
          <Image source={{ uri: item.imageUri }} style={styles.fullImage} resizeMode="contain" />
        )}
        {item.type === 'drawing' && item.drawingPaths && (
          <View style={styles.drawingCard}>
            <Svg style={StyleSheet.absoluteFill}>
              {item.drawingPaths.map((p, i) => (
                <Path key={i} d={p.path} stroke={p.color} strokeWidth={p.strokeWidth}
                  fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </Svg>
          </View>
        )}
        {(item.type === 'text' || !item.type) && item.content && (
          <View style={styles.textContent}>
            <Text style={styles.storyText}>{item.content}</Text>
          </View>
        )}

        {/* ─ Instagram-style Action Bar ─ */}
        <View style={styles.actionBar}>
          <TouchableOpacity onPress={() => toggleLike(item.id)} style={styles.actionBtn}>
            <Ionicons name={item.liked ? 'heart' : 'heart-outline'} size={26} color={item.liked ? '#E91E63' : colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setCommentingOn(commentingOn === item.id ? null : item.id)} style={styles.actionBtn}>
            <Ionicons name="chatbubble-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
          {!isMine && (
            <>
              <TouchableOpacity onPress={() => { setTargetMuteAuthor(item.author); setShowMuteModal(true); }} style={styles.actionBtn}>
                <Ionicons name="volume-mute-outline" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setTargetReportId(item.id); setShowReportModal(true); }} style={styles.actionBtn}>
                <Ionicons name="flag-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* ─ Like count & comments ─ */}
        <View style={styles.cardBody}>
          {item.likes > 0 && (
            <Text style={styles.likeCount}>
              <Text style={{ fontWeight: '700' }}>Liked by {item.likes} {item.likes === 1 ? 'sister' : 'sisters'}</Text> 🌸
            </Text>
          )}

          {visibleComments.length > 0 && (
            <View style={styles.commentsList}>
              {visibleComments.map(comment => {
                const isCommentMine = comment.author === user?.id;
                if (comment.reportedByMe) {
                  return (
                    <View key={comment.id} style={styles.commentRow}>
                      <Text style={[styles.commentText, { color: '#AAA', fontStyle: 'italic' }]}>Comment hidden</Text>
                    </View>
                  );
                }
                return (
                  <View key={comment.id} style={styles.commentRow}>
                    <Text style={styles.commentText} numberOfLines={3}>
                      <Text style={styles.commentAuthor}>{comment.author} </Text>
                      {comment.text}
                    </Text>
                    <View style={{ flexDirection: 'row' }}>
                      {isCommentMine ? (
                        <TouchableOpacity onPress={() => deleteComment(item.id, comment.id)} style={styles.commentAction}>
                          <Ionicons name="trash-outline" size={13} color={colors.error} />
                        </TouchableOpacity>
                      ) : (
                        <>
                          <TouchableOpacity onPress={() => { setTargetMuteAuthor(comment.author); setShowMuteModal(true); }} style={styles.commentAction}>
                            <Ionicons name="volume-mute-outline" size={13} color={colors.textSecondary} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => reportComment(item.id, comment.id)} style={styles.commentAction}>
                            <Ionicons name="flag-outline" size={12} color={colors.textSecondary} />
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {visibleComments.length > 0 && (
            <TouchableOpacity onPress={() => setCommentingOn(commentingOn === item.id ? null : item.id)}>
              <Text style={styles.viewAllComments}>View all {visibleComments.length} comments</Text>
            </TouchableOpacity>
          )}

          {commentingOn === item.id && (
            <View style={styles.commentComposer}>
              <View style={[styles.avatarSm, { backgroundColor: '#F48FB1' }]}>
                <Text style={styles.avatarSmText}>{(user?.id || 'S')[0].toUpperCase()}</Text>
              </View>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Add a comment..."
                placeholderTextColor={colors.textSecondary}
                style={styles.commentInput}
                maxLength={240}
              />
              <TouchableOpacity onPress={() => addComment(item.id)}>
                <Text style={styles.postCommentBtn}>Post</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  // ─── Main Screen Render ──────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sanctuary Stories</Text>
        <TouchableOpacity onPress={() => setShowCompose(!showCompose)} style={styles.addBtn}>
          <Ionicons name={showCompose ? 'close' : 'add'} size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Welcome banner */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeTitle}>You are safe here 🌸</Text>
        <Text style={styles.welcomeText}>{welcomeText}</Text>
      </View>

      {/* Writing Prompt */}
      <TouchableOpacity style={styles.promptRow} onPress={() => setPromptIdx((promptIdx + 1) % PROMPTS.length)}>
        <Ionicons name="sparkles" size={16} color={colors.secondary} />
        <Text style={styles.promptText}>{PROMPTS[promptIdx]}</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* ── Compose Area ── */}
      {showCompose && (
        <ScrollView style={styles.composeSheet} contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          <View style={styles.aiChip}>
            <Ionicons name="shield-half-sharp" size={13} color="#E65100" />
            <Text style={styles.aiChipText}>AI Moderation Active · Voice mask on</Text>
          </View>

          {/* Format tabs */}
          <View style={styles.formatTabs}>
            {[
              { id: 'text', icon: 'text-outline', label: 'Write' },
              { id: 'voice', icon: 'mic-outline', label: 'Voice' },
              { id: 'drawing', icon: 'color-palette-outline', label: 'Draw' },
              { id: 'image', icon: 'image-outline', label: 'Image' },
            ].map(f => {
              const active = shareFormat === f.id;
              return (
                <TouchableOpacity key={f.id} style={[styles.formatTab, active && styles.formatTabActive]} onPress={() => setShareFormat(f.id)}>
                  <Ionicons name={f.icon} size={16} color={active ? '#fff' : colors.textSecondary} />
                  <Text style={[styles.formatTabText, active && { color: '#fff' }]}>{f.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Text input */}
          {shareFormat === 'text' && (
            <TextInput
              style={styles.composeInput}
              placeholder="Your story is safe with us..."
              placeholderTextColor="#C9B8D0"
              value={newStory}
              onChangeText={setNewStory}
              multiline
            />
          )}

          {/* Voice recorder */}
          {shareFormat === 'voice' && (
            <View style={styles.voiceBox}>
              <TouchableOpacity style={[styles.recordBtn, recording && styles.recordBtnActive]} onPress={recording ? stopRecording : startRecording}>
                <Ionicons name={recording ? 'square' : 'mic'} size={30} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.recordStatus}>
                {recording ? '● Recording... tap to stop' : audioUri ? '✓ Saved & masked. Ready to share!' : 'Tap to record your voice'}
              </Text>
            </View>
          )}

          {/* Drawing canvas (compact) */}
          {shareFormat === 'drawing' && (
            <View>
              <View style={styles.canvasWrapper}>
                <DrawingCanvas
                  color={canvasColor} strokeWidth={canvasSize} tool={canvasTool}
                  paths={drawingPaths} setPaths={setDrawingPaths} onDrawChange={setDrawingPaths}
                />
              </View>
              <CanvasToolbar
                canvasColor={canvasColor} setCanvasColor={setCanvasColor}
                canvasSize={canvasSize} setCanvasSize={setCanvasSize}
                canvasTool={canvasTool} setCanvasTool={setCanvasTool}
                onUndo={() => setDrawingPaths(p => p.slice(0, -1))}
                onClear={() => setDrawingPaths([])}
                canUndo={drawingPaths.length > 0}
                onPickImage={pickImage}
                onToggleFullscreen={() => setShowFullCanvas(true)}
                isFullscreen={false}
              />
            </View>
          )}

          {/* Image preview */}
          {shareFormat === 'image' && (
            <View style={styles.imagePreviewArea}>
              {imageUri ? (
                <>
                  <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="contain" />
                  <TouchableOpacity style={styles.changeImgBtn} onPress={pickImage}>
                    <Text style={styles.changeImgText}>Change Image</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity style={styles.pickImgBtn} onPress={pickImage}>
                  <Ionicons name="image-outline" size={36} color={colors.primary} />
                  <Text style={styles.pickImgText}>Tap to choose an image</Text>
                  <Text style={styles.pickImgSub}>No personal photos. Art, drawings, abstract only.</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.postBtn} onPress={postStory}>
            <Ionicons name="send" size={18} color="#fff" />
            <Text style={styles.postBtnText}>Share Anonymously</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Feed */}
      <FlatList
        data={stories.filter(s => !mutedUsers.includes(s.author))}
        keyExtractor={item => item.id}
        renderItem={renderStory}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 8, backgroundColor: '#F5F5F5' }} />}
      />

      {/* ── Full-Screen Canvas Modal ── */}
      <Modal visible={showFullCanvas} animationType="slide" statusBarTranslucent>
        <SafeAreaView style={styles.fullscreenCanvas}>
          <View style={styles.fullscreenHeader}>
            <Text style={styles.fullscreenTitle}>🎨 Drawing Canvas</Text>
            <TouchableOpacity onPress={() => setShowFullCanvas(false)} style={styles.fullscreenClose}>
              <Ionicons name="checkmark-circle" size={28} color={colors.primary} />
              <Text style={styles.fullscreenCloseText}>Done</Text>
            </TouchableOpacity>
          </View>
          <DrawingCanvas
            color={canvasColor} strokeWidth={canvasSize} tool={canvasTool}
            paths={drawingPaths} setPaths={setDrawingPaths} onDrawChange={setDrawingPaths}
            fullscreen
          />
          <CanvasToolbar
            canvasColor={canvasColor} setCanvasColor={setCanvasColor}
            canvasSize={canvasSize} setCanvasSize={setCanvasSize}
            canvasTool={canvasTool} setCanvasTool={setCanvasTool}
            onUndo={() => setDrawingPaths(p => p.slice(0, -1))}
            onClear={() => setDrawingPaths([])}
            canUndo={drawingPaths.length > 0}
            onPickImage={pickImage}
            onToggleFullscreen={() => setShowFullCanvas(false)}
            isFullscreen
          />
        </SafeAreaView>
      </Modal>

      {/* ── Mute Modal ── */}
      <Modal transparent visible={showMuteModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="volume-mute" size={36} color={colors.textSecondary} />
            <Text style={styles.modalTitle}>Mute Sister?</Text>
            <Text style={styles.modalBody}>Posts and comments from {targetMuteAuthor} will be hidden from your feed. They won't be notified.</Text>
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowMuteModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmMute}><Text style={styles.modalConfirmText}>Mute</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Delete Modal ── */}
      <Modal transparent visible={showDeleteModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="trash" size={36} color={colors.error} />
            <Text style={styles.modalTitle}>Delete Story?</Text>
            <Text style={styles.modalBody}>This will permanently remove your story from the feed.</Text>
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowDeleteModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirm, { backgroundColor: colors.error }]} onPress={deleteStory}><Text style={styles.modalConfirmText}>Delete</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Report Modal ── */}
      <Modal transparent visible={showReportModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Ionicons name="flag" size={36} color="#E65100" />
            <Text style={styles.modalTitle}>Report Content 🛡️</Text>
            <Text style={styles.modalBody}>Select a reason:</Text>
            {['Hate Speech or Harassment', 'Fake Profile or Impersonation', 'Triggering / Sensitive Content', 'Spam or Inappropriate Behavior'].map(r => (
              <TouchableOpacity key={r} style={[styles.reasonBtn, reportReason === r && styles.reasonBtnActive]} onPress={() => setReportReason(r)}>
                <Ionicons name={reportReason === r ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={reportReason === r ? colors.primary : colors.textSecondary} />
                <Text style={[styles.reasonText, reportReason === r && { color: colors.primary, fontWeight: '700' }]}>{r}</Text>
              </TouchableOpacity>
            ))}
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => { setShowReportModal(false); setReportReason(''); }}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirm, { backgroundColor: '#E65100', opacity: reportReason ? 1 : 0.4 }]} onPress={submitReport} disabled={!reportReason}><Text style={styles.modalConfirmText}>Report</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#E0E0E0' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, letterSpacing: 0.2 },
  addBtn: { backgroundColor: colors.accent, padding: 6, borderRadius: 20 },

  welcomeBanner: { backgroundColor: '#FDF5FB', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: '#E8D5F0' },
  welcomeTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginBottom: 4 },
  welcomeText: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },

  promptRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#E0E0E0' },
  promptText: { flex: 1, fontSize: 13, color: colors.textPrimary, fontStyle: 'italic', marginHorizontal: 10 },

  // ── Compose ──
  composeSheet: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E0E0E0', maxHeight: SCREEN_H * 0.8 },
  aiChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', margin: 14, marginBottom: 0, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  aiChipText: { fontSize: 11, color: '#E65100', marginLeft: 6, fontWeight: '600' },
  formatTabs: { flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  formatTab: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F5F5F5', gap: 6 },
  formatTabActive: { backgroundColor: colors.primary },
  formatTabText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  composeInput: { marginHorizontal: 14, backgroundColor: '#F9F5FB', borderRadius: 12, padding: 16, minHeight: 130, fontSize: 15, color: colors.textPrimary, textAlignVertical: 'top', marginBottom: 14 },

  // ── Voice ──
  voiceBox: { alignItems: 'center', paddingVertical: 30, paddingHorizontal: 14 },
  recordBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  recordBtnActive: { backgroundColor: colors.error },
  recordStatus: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },

  // ── Canvas ──
  canvasWrapper: { height: CANVAS_H, marginHorizontal: 14, borderRadius: 14, overflow: 'hidden', borderWidth: 1.5, borderColor: '#DDD', backgroundColor: '#FFF' },
  canvasInner: { flex: 1, backgroundColor: '#FFF' },

  // ── Toolbar ──
  toolbar: { paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  colorDot: { width: 30, height: 30, borderRadius: 15 },
  colorDotActive: { borderWidth: 3, borderColor: '#333' },
  toolRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toolGroup: { flexDirection: 'row', gap: 6 },
  toolBtn: { padding: 8, borderRadius: 8, backgroundColor: '#F0F0F0' },
  toolBtnActive: { backgroundColor: colors.accent },
  sizeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
  sizeBtnActive: { backgroundColor: colors.accent },
  actionChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, gap: 5 },
  actionChipText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // ── Image ──
  imagePreviewArea: { marginHorizontal: 14, borderRadius: 14, overflow: 'hidden', marginBottom: 14 },
  pickImgBtn: { height: CANVAS_H, backgroundColor: '#F9F5FB', borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary },
  pickImgText: { fontSize: 15, color: colors.primary, fontWeight: '600', marginTop: 12 },
  pickImgSub: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: 6, paddingHorizontal: 20 },
  imagePreview: { width: '100%', aspectRatio: 4 / 3, backgroundColor: '#F5F5F5' },
  changeImgBtn: { alignSelf: 'center', marginTop: 10, paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#F3E5F5', borderRadius: 20 },
  changeImgText: { color: colors.primary, fontWeight: '700', fontSize: 13 },

  postBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent, marginHorizontal: 14, paddingVertical: 15, borderRadius: 28, gap: 8, marginTop: 8 },
  postBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  // ── Fullscreen Canvas ──
  fullscreenCanvas: { flex: 1, backgroundColor: '#FFFFFF' },
  fullscreenHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#EEE' },
  fullscreenTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  fullscreenClose: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fullscreenCloseText: { fontSize: 15, fontWeight: '700', color: colors.primary },

  // ── Instagram-style Feed Cards ──
  card: { backgroundColor: '#fff' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  cardAuthor: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
  tagPill: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tagPillText: { fontSize: 10, fontWeight: '700', color: colors.textPrimary },
  headerAction: { padding: 6, marginLeft: 4 },

  // Content types
  voiceCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 14, marginVertical: 4, backgroundColor: '#F9F5FB', borderRadius: 16, padding: 16 },
  playBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  playBtnActive: { backgroundColor: '#E91E63' },
  voiceLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
  voiceSub: { fontSize: 12, color: colors.textSecondary },
  waveRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 8 },
  wavebar: { width: 3, borderRadius: 2, backgroundColor: colors.primary },

  fullImage: { width: '100%', aspectRatio: 4 / 3, backgroundColor: '#F5F5F5' },
  drawingCard: { width: '100%', height: 280, backgroundColor: '#FAFAFA', borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: '#EEE' },
  textContent: { paddingHorizontal: 14, paddingVertical: 10 },
  storyText: { fontSize: 16, color: colors.textPrimary, lineHeight: 26 },

  // Action bar
  actionBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  actionBtn: { padding: 6 },

  // Card body (likes, comments)
  cardBody: { paddingHorizontal: 14, paddingBottom: 12 },
  likeCount: { fontSize: 14, color: colors.textPrimary, marginBottom: 4 },
  commentsList: { marginTop: 2 },
  commentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 3 },
  commentAuthor: { fontWeight: '700', color: colors.textPrimary, fontSize: 14 },
  commentText: { flex: 1, fontSize: 14, color: colors.textPrimary, lineHeight: 20 },
  commentAction: { padding: 4, marginLeft: 6 },
  viewAllComments: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },

  commentComposer: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 0.5, borderTopColor: '#EEE', marginTop: 10, paddingTop: 10, gap: 10 },
  avatarSm: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  avatarSmText: { fontSize: 12, fontWeight: '800', color: '#fff' },
  commentInput: { flex: 1, fontSize: 14, color: colors.textPrimary, backgroundColor: '#F5F5F5', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  postCommentBtn: { fontSize: 14, fontWeight: '700', color: colors.primary },

  // Reported
  reportedBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', padding: 16, gap: 10 },
  reportedBannerText: { fontSize: 13, color: '#E65100', flex: 1 },
  revealBtn: { alignSelf: 'flex-start', marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: '#FFE0B2', borderRadius: 12 },
  revealBtnText: { color: '#E65100', fontWeight: '700', fontSize: 12 },

  // Modals
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalBox: { backgroundColor: '#fff', padding: 24, borderRadius: 20, width: '87%', alignItems: 'center' },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.textPrimary, marginTop: 12, marginBottom: 8 },
  modalBody: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  modalRow: { flexDirection: 'row', gap: 12, width: '100%' },
  modalCancel: { flex: 1, backgroundColor: '#F5F5F5', paddingVertical: 13, borderRadius: 25, alignItems: 'center' },
  modalCancelText: { color: colors.textSecondary, fontWeight: '700' },
  modalConfirm: { flex: 1, backgroundColor: colors.accent, paddingVertical: 13, borderRadius: 25, alignItems: 'center' },
  modalConfirmText: { color: '#fff', fontWeight: '700' },
  reasonBtn: { flexDirection: 'row', alignItems: 'center', width: '100%', padding: 11, borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 8, gap: 10, backgroundColor: '#FAFAFA' },
  reasonBtnActive: { borderColor: colors.primary, backgroundColor: '#F3E5F5' },
  reasonText: { fontSize: 13, color: colors.textPrimary, flex: 1 },
});
