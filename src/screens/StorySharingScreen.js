import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TextInput, TouchableOpacity, Alert, ScrollView, Modal,
  PanResponder, Dimensions, Platform, KeyboardAvoidingView
} from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import Svg, { Path } from 'react-native-svg';

// ═══════════════════════════════════════════════════════════════
//   CONSTANTS & MODERATION
// ═══════════════════════════════════════════════════════════════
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
  Courage: '#FBE4F0', Grief: '#E0ECF8', Healing: '#E8F5E9',
  Anger: '#FFF3E0', Hope: '#F3E5F5', Love: '#FCE4EC',
};
const STORY_TAGS = ['Healing', 'Courage', 'Grief', 'Anger', 'Hope', 'Love'];

// ─── Comment Moderation (Strictly for Comments) ──────────────────────────────
// Comments MUST be supportive, respectful, and encouraging.
// Personal attacks, toxic insults, bullying, and harassment are blocked in comments.
const TOXIC_COMMENT_WORDS = [
  // Profanity & Insults
  'bitch', 'whore', 'slut', 'fat', 'ugly', 'idiot', 'stupid', 'bastard', 'asshole',
  'cunt', 'pussy', 'dick', 'fuck', 'fuckyou', 'shut up', 'shutup', 'loser', 'nasty',
  'scum', 'trash', 'disgusting', 'creep', 'fake', 'liar', 'worthless', 'fool', 'dumb',
  'moron', 'retard', 'bitchy', 'slutty', 'pig', 'cow', 'bitchass', 'douche', 'jackass',
  'prick', 'twat', 'hoe', 'skank', 'tramp', 'dipshit', 'shithead', 'bullshit',

  // Death Threats & Self-Harm Encouragement
  'kill yourself', 'killyourself', 'go die', 'godie', 'deserve to die', 'deservetodie',
  'hope you die', 'hopeyoudie', 'die please', 'dieplease', 'kill u', 'killu', 'kill yrself',
  'kys', 'k.y.s', 'hang yourself', 'hangyourself', 'u deserve to die', 'you deserve to die',
  'end your life', 'endyourlife', 'drink bleach', 'drinkbleach', 'shoot yourself',
  'cut yourself', 'jump off', 'slit your', 'choke on', 'rot in hell', 'burn in hell',
  'go to hell', 'die alone', 'no one loves you', 'nobody loves you', 'do us all a favor',

  // Hate, Aggression & Harassment
  'wtf', 'w.t.f', 'hate you', 'hate u', 'i hate you', 'get lost', 'nobody cares',
  'no one cares', 'who asked', 'cry about it', 'stfu', 's.t.f.u', 'gtfo', 'g.t.f.o',
  'u r ugly', 'you are ugly', 'u r fat', 'you are fat', 'disgusting human', 'attention seeker',
  'clown', 'freak', 'weirdo', 'psycho', 'crazy bitch', 'dramaqueen', 'drama queen',
  'stop whining', 'stop crying', 'grow up', 'fake story', 'fake post', 'liar',

  // Sexual Harassment & Inappropriate Remarks
  'send nudes', 'send pic', 'show bobs', 'show vagene', 'horny', 'sexy', 'boobs',
  'tits', 'butt', 'ass', 'strip', 'nude', 'naked', 'touch yourself', 'suck my',

  // Leetspeak & Evasion Variations
  'fck', 'fuk', 'f*ck', 'b!tch', 'b1tch', 'sh!t', 'sh1t', 'c*nt', 'sl*t', 'wh*re',
  'k1ll', 'd!e', 'di3', 'd3ath', 'stf*u', 'wt*f', 'a$$hole', 'a$$', 'b.i.t.c.h'
];

const isCommentToxic = (text) => {
  if (!text) return false;
  
  // Normalized lowercase text without special chars/spaces for obfuscated phrase matching
  const lower = text.toLowerCase();
  const stripped = lower.replace(/[^a-z0-9]/g, ''); 
  const lowerCleanWords = lower.replace(/[^a-z0-9\s]/g, ' ');

  // 1. Direct matching of dataset entries against raw, cleaned, and stripped text
  const matched = TOXIC_COMMENT_WORDS.some(w => {
    const cleanW = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    return lower.includes(w) || lowerCleanWords.includes(w) || stripped.includes(cleanW);
  });
  if (matched) return true;

  // 2. Pattern: Leetspeak / Symbol Evasion (e.g. k.i.l.l, f.u.c.k, d-i-e)
  const leetSubstituted = lower
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/!/g, 'i')
    .replace(/[^a-z]/g, '');

  if (TOXIC_COMMENT_WORDS.some(w => {
    const cleanW = w.toLowerCase().replace(/[^a-z]/g, '');
    return cleanW.length > 2 && leetSubstituted.includes(cleanW);
  })) {
    return true;
  }

  // 3. Pattern: Death / Self-Harm Threats Contextual Rules
  const harmVerbs = /(kill|die|suicide|hang|harm|end|choke|bleed|drown|shoot|slit|burn|rot)/i;
  const targetPronouns = /(you|u|ur|your|yrself|yourself|life)/i;
  const maliciousIntents = /(deserve|hope|should|will|go|better|please|must)/i;
  
  if (harmVerbs.test(lower) && targetPronouns.test(lower)) {
    if (maliciousIntents.test(lower) || lower.includes('kys') || lower.includes('die')) {
      return true;
    }
  }

  // 4. Pattern: Targeted Harassment & Invalidating Abuse
  const harassmentPatterns = [
    /nobody\s+(likes|loves|cares|wants)\s+(you|u)/i,
    /no\s+one\s+(likes|loves|cares|wants)\s+(you|u)/i,
    /do\s+(us|everyone)\s+a\s+favo(r|ur)/i,
    /you\s+should\s+(just\s+)?(die|leave|disappear)/i,
    /u\s+should\s+(just\s+)?(die|leave|disappear)/i,
    /attention\s+seek(er|ing)/i,
    /fake\s+(story|post|account|person)/i
  ];

  if (harassmentPatterns.some(pattern => pattern.test(lower))) {
    return true;
  }

  return false;
};

// ─── Palette & Tools ──────────────────────────────────────────────────────────
const PALETTE = [
  '#000000', '#FFFFFF', '#E91E63', '#9C27B0', '#3F51B5',
  '#2196F3', '#00BCD4', '#4CAF50', '#8BC34A', '#FF9800',
  '#FF5722', '#795548', '#9E9E9E', '#607D8B', '#F1A7C3',
  '#D4B2D8', '#9AD1D4', '#E6C280', '#4A3B4C', '#FFF9C4',
];

const WEB_TOOLS = [
  { id: 'pen',     label: 'Pen',     icon: 'create-outline' },
  { id: 'pencil',  label: 'Pencil',  icon: 'pencil-outline' },
  { id: 'brush',   label: 'Brush',   icon: 'brush-outline' },
  { id: 'eraser',  label: 'Eraser',  icon: 'remove-circle-outline' },
  { id: 'line',    label: 'Line',    icon: 'analytics-outline' },
  { id: 'rect',    label: 'Rect',    icon: 'square-outline' },
  { id: 'circle',  label: 'Ellipse', icon: 'ellipse-outline' },
  { id: 'fill',    label: 'Fill',    icon: 'color-fill-outline' },
];

const NATIVE_TOOLS = [
  { id: 'freehand', label: 'Draw',   icon: 'brush-outline' },
  { id: 'line',     label: 'Line',   icon: 'analytics-outline' },
  { id: 'rect',     label: 'Box',    icon: 'square-outline' },
  { id: 'circle',   label: 'Circle', icon: 'ellipse-outline' },
];

// ═══════════════════════════════════════════════════════════════
//   WEB HTML5 CANVAS (Paint-like: never loses work on tool change)
// ═══════════════════════════════════════════════════════════════
const WebDrawingCanvas = forwardRef(({ color, strokeWidth, tool }, ref) => {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const snapshotRef = useRef(null);
  const historyRef = useRef([]);
  const redoRef = useRef([]);
  const colorRef = useRef(color);
  const strokeRef = useRef(strokeWidth);
  const toolRef = useRef(tool);
  const isInitialized = useRef(false);

  // Update refs on prop changes WITHOUT clearing canvas
  useEffect(() => { colorRef.current = color; }, [color]);
  useEffect(() => { strokeRef.current = strokeWidth; }, [strokeWidth]);
  useEffect(() => { toolRef.current = tool; }, [tool]);

  // Initial setup: fill white only once on first load
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isInitialized.current) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    isInitialized.current = true;
  }, []);

  const saveHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 60) historyRef.current.shift();
    redoRef.current = [];
  };

  const applyCtxStyle = (ctx) => {
    const t = toolRef.current;
    ctx.strokeStyle = colorRef.current;
    ctx.fillStyle = colorRef.current;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;

    if (t === 'pen') {
      ctx.lineWidth = strokeRef.current;
    } else if (t === 'pencil') {
      ctx.lineWidth = Math.max(1, strokeRef.current * 0.7);
      ctx.globalAlpha = 0.75;
    } else if (t === 'brush') {
      ctx.lineWidth = strokeRef.current * 2.5;
      ctx.globalAlpha = 0.55;
    } else if (t === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = strokeRef.current * 4;
      ctx.globalAlpha = 1.0;
    } else {
      ctx.lineWidth = strokeRef.current;
    }
  };

  const floodFill = (ctx, px, py) => {
    const canvas = canvasRef.current;
    const { width, height } = canvas;
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    const hex = colorRef.current.replace('#', '');
    const fr = parseInt(hex.substr(0, 2), 16);
    const fg = parseInt(hex.substr(2, 2), 16);
    const fb = parseInt(hex.substr(4, 2), 16);
    const ix = Math.floor(px), iy = Math.floor(py);
    const startIdx = (iy * width + ix) * 4;
    const tr = d[startIdx], tg = d[startIdx + 1], tb = d[startIdx + 2];
    if (tr === fr && tg === fg && tb === fb) return;
    const match = (i) => Math.abs(d[i] - tr) < 32 && Math.abs(d[i + 1] - tg) < 32 && Math.abs(d[i + 2] - tb) < 32;
    const stack = [ix + iy * width];
    const seen = new Uint8Array(width * height);
    while (stack.length) {
      const idx = stack.pop();
      if (seen[idx]) continue;
      const i4 = idx * 4;
      if (!match(i4)) continue;
      seen[idx] = 1;
      d[i4] = fr; d[i4 + 1] = fg; d[i4 + 2] = fb; d[i4 + 3] = 255;
      const x = idx % width, y = Math.floor(idx / width);
      if (x > 0) stack.push(idx - 1);
      if (x < width - 1) stack.push(idx + 1);
      if (y > 0) stack.push(idx - width);
      if (y < height - 1) stack.push(idx + width);
    }
    ctx.putImageData(imgData, 0, 0);
  };

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const src = e.touches ? e.touches[0] : e;
    return { x: (src.clientX - rect.left) * scaleX, y: (src.clientY - rect.top) * scaleY };
  };

  const onDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    isDrawing.current = true;
    startPos.current = pos;

    if (toolRef.current === 'fill') {
      floodFill(ctx, pos.x, pos.y);
      saveHistory();
      isDrawing.current = false;
      return;
    }
    if (['line', 'rect', 'circle'].includes(toolRef.current)) {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return;
    }
    applyCtxStyle(ctx);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const onMove = (e) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    const { x: sx, y: sy } = startPos.current;

    if (['pen', 'pencil', 'brush', 'eraser'].includes(toolRef.current)) {
      applyCtxStyle(ctx);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    } else if (toolRef.current === 'line') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      applyCtxStyle(ctx);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(pos.x, pos.y); ctx.stroke();
    } else if (toolRef.current === 'rect') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      applyCtxStyle(ctx);
      ctx.beginPath(); ctx.strokeRect(sx, sy, pos.x - sx, pos.y - sy);
    } else if (toolRef.current === 'circle') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      applyCtxStyle(ctx);
      const rx = Math.abs(pos.x - sx) / 2, ry = Math.abs(pos.y - sy) / 2;
      const cx = Math.min(sx, pos.x) + rx, cy = Math.min(sy, pos.y) + ry;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx || 1, ry || 1, 0, 0, Math.PI * 2); ctx.stroke();
    }
  };

  const onUp = (e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';
    saveHistory();
  };

  useImperativeHandle(ref, () => ({
    undo() {
      const canvas = canvasRef.current;
      if (!canvas || historyRef.current.length < 2) return;
      const ctx = canvas.getContext('2d');
      redoRef.current.push(historyRef.current.pop());
      ctx.putImageData(historyRef.current[historyRef.current.length - 1], 0, 0);
    },
    redo() {
      const canvas = canvasRef.current;
      if (!canvas || !redoRef.current.length) return;
      const ctx = canvas.getContext('2d');
      const next = redoRef.current.pop();
      historyRef.current.push(next);
      ctx.putImageData(next, 0, 0);
    },
    clear() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveHistory();
    },
    download() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = 'silenced-voices-drawing.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    },
    toDataURL() {
      const canvas = canvasRef.current;
      return canvas ? canvas.toDataURL('image/png') : null;
    }
  }));

  return React.createElement('canvas', {
    ref: canvasRef,
    width: 1600,
    height: 900,
    style: {
      width: '100%', height: '100%', display: 'block',
      touchAction: 'none',
      cursor: toolRef.current === 'eraser' ? 'cell'
            : toolRef.current === 'fill' ? 'copy' : 'crosshair',
      backgroundColor: '#FFFFFF',
    },
    onMouseDown: onDown, onMouseMove: onMove, onMouseUp: onUp, onMouseLeave: onUp,
    onTouchStart: onDown, onTouchMove: onMove, onTouchEnd: onUp,
  });
});

// ═══════════════════════════════════════════════════════════════
//   NATIVE SVG CANVAS (fallback)
// ═══════════════════════════════════════════════════════════════
const NativeDrawingCanvas = forwardRef(({ color, strokeWidth, tool, paths, setPaths }, ref) => {
  const [currentPath, setCurrentPath] = useState('');
  const canvasViewRef = useRef(null);
  const colorRef = useRef(color);
  const strokeRef = useRef(strokeWidth);
  const toolRef = useRef(tool);
  const pathsRef = useRef(paths);
  const currentPathRef = useRef('');
  const startRef = useRef({ x: 0, y: 0 });
  const canvasAbsRef = useRef({ x: 0, y: 0 });

  useEffect(() => { colorRef.current = color; }, [color]);
  useEffect(() => { strokeRef.current = strokeWidth; }, [strokeWidth]);
  useEffect(() => { toolRef.current = tool; }, [tool]);
  useEffect(() => { pathsRef.current = paths; }, [paths]);

  const measureCanvas = useCallback(() => {
    if (canvasViewRef.current?.measure) {
      canvasViewRef.current.measure((_fx, _fy, _w, _h, px, py) => {
        canvasAbsRef.current = { x: px, y: py };
      });
    }
  }, []);

  const getCoords = (evt) => {
    const { pageX, pageY } = evt.nativeEvent;
    return { x: Math.max(0, pageX - canvasAbsRef.current.x), y: Math.max(0, pageY - canvasAbsRef.current.y) };
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: (evt) => {
      const { x, y } = getCoords(evt);
      startRef.current = { x, y };
      if (toolRef.current === 'freehand') {
        const p = `M${x.toFixed(1)},${y.toFixed(1)}`;
        currentPathRef.current = p; setCurrentPath(p);
      }
    },
    onPanResponderMove: (evt) => {
      const { x, y } = getCoords(evt);
      const { x: sx, y: sy } = startRef.current;
      let p = '';
      if (toolRef.current === 'freehand') p = `${currentPathRef.current} L${x.toFixed(1)},${y.toFixed(1)}`;
      else if (toolRef.current === 'line') p = `M${sx},${sy} L${x},${y}`;
      else if (toolRef.current === 'rect') { const w = x - sx, h = y - sy; p = `M${sx},${sy} h${w} v${h} h${-w} Z`; }
      else if (toolRef.current === 'circle') {
        const r = Math.sqrt((x-sx)**2 + (y-sy)**2);
        if (r > 1) p = `M${sx-r},${sy} a${r},${r} 0 1,0 ${r*2},0 a${r},${r} 0 1,0 ${-r*2},0`;
      }
      currentPathRef.current = p; setCurrentPath(p);
    },
    onPanResponderRelease: () => {
      if (currentPathRef.current) {
        const updated = [...pathsRef.current, { path: currentPathRef.current, color: colorRef.current, strokeWidth: strokeRef.current }];
        setPaths(updated);
        currentPathRef.current = ''; setCurrentPath('');
      }
    },
  })).current;

  useImperativeHandle(ref, () => ({
    undo() { setPaths(prev => prev.slice(0, -1)); },
    redo() {},
    clear() { setPaths([]); },
    download() {},
    toDataURL() { return null; }
  }));

  return (
    <View ref={canvasViewRef} style={{ flex: 1, backgroundColor: '#FFF' }} onLayout={measureCanvas} collapsable={false} {...panResponder.panHandlers}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        {paths.map((p, i) => <Path key={i} d={p.path} stroke={p.color} strokeWidth={p.strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
        {currentPath ? <Path d={currentPath} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </Svg>
    </View>
  );
});

const DrawingCanvas = Platform.OS === 'web' ? WebDrawingCanvas : NativeDrawingCanvas;
const TOOLS = Platform.OS === 'web' ? WEB_TOOLS : NATIVE_TOOLS;

// ═══════════════════════════════════════════════════════════════
//   CANVAS TOOLBAR
// ═══════════════════════════════════════════════════════════════
const CanvasToolbar = ({
  color, setColor, strokeWidth, setStrokeWidth, tool, setTool,
  canvasRef, onDone
}) => (
  <View style={tb.toolbar}>
    {/* Colors row */}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tb.palette}>
      {PALETTE.map(c => (
        <TouchableOpacity key={c} onPress={() => setColor(c)}
          style={[tb.colorDot, { backgroundColor: c }, color === c && tb.colorDotActive, c === '#FFFFFF' && tb.colorDotBorder]} />
      ))}
    </ScrollView>

    {/* Tools row */}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tb.toolsRow}>
      {TOOLS.map(t => (
        <TouchableOpacity key={t.id} style={[tb.toolBtn, tool === t.id && tb.toolBtnActive]} onPress={() => setTool(t.id)}>
          <Ionicons name={t.icon} size={16} color={tool === t.id ? '#fff' : colors.textPrimary} />
          <Text style={[tb.toolLabel, tool === t.id && { color: '#fff' }]}>{t.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>

    {/* Size & Action Row */}
    <View style={tb.actionRow}>
      <Text style={tb.sizeLabel}>Size:</Text>
      {[2, 4, 8, 14, 22].map(sz => (
        <TouchableOpacity key={sz} onPress={() => setStrokeWidth(sz)} style={[tb.sizeBtn, strokeWidth === sz && tb.sizeBtnActive]}>
          <View style={{ width: sz + 2, height: sz + 2, borderRadius: (sz + 2) / 2, backgroundColor: strokeWidth === sz ? '#fff' : colors.textPrimary }} />
        </TouchableOpacity>
      ))}

      <View style={{ flex: 1 }} />

      <TouchableOpacity onPress={() => canvasRef.current?.undo()} style={tb.chip}>
        <Ionicons name="arrow-undo" size={15} color="#fff" />
        <Text style={tb.chipText}>Undo</Text>
      </TouchableOpacity>
      {Platform.OS === 'web' && (
        <TouchableOpacity onPress={() => canvasRef.current?.redo()} style={[tb.chip, { backgroundColor: '#607D8B' }]}>
          <Ionicons name="arrow-redo" size={15} color="#fff" />
          <Text style={tb.chipText}>Redo</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={() => canvasRef.current?.clear()} style={[tb.chip, { backgroundColor: colors.error }]}>
        <Ionicons name="trash-outline" size={15} color="#fff" />
        <Text style={tb.chipText}>Clear</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDone} style={[tb.chip, { backgroundColor: '#388E3C' }]}>
        <Ionicons name="checkmark-circle" size={16} color="#fff" />
        <Text style={tb.chipText}>Done ✓</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const tb = StyleSheet.create({
  toolbar: { backgroundColor: '#1A1A2E', paddingVertical: 10, paddingHorizontal: 12, gap: 10 },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  colorDot: { width: 30, height: 30, borderRadius: 15 },
  colorDotActive: { borderWidth: 3, borderColor: '#fff' },
  colorDotBorder: { borderWidth: 1, borderColor: '#888' },
  toolsRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  toolBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: '#2D2D44', gap: 6 },
  toolBtnActive: { backgroundColor: colors.accent },
  toolLabel: { fontSize: 12, color: '#AAA', fontWeight: '600' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  sizeLabel: { fontSize: 12, color: '#AAA', fontWeight: '600', marginRight: 2 },
  sizeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#2D2D44', justifyContent: 'center', alignItems: 'center' },
  sizeBtnActive: { backgroundColor: colors.accent },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#455A64', gap: 5 },
  chipText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});

// ═══════════════════════════════════════════════════════════════
//   DEDICATED FULL-SCREEN DRAWING WORKSPACE (Modal)
// ═══════════════════════════════════════════════════════════════
const DedicatedDrawingWorkspace = ({ visible, onClose, onSaveDrawing, paths, setPaths }) => {
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(5);
  const [tool, setTool] = useState(Platform.OS === 'web' ? 'pen' : 'freehand');
  const canvasRef = useRef(null);

  const handleDone = () => {
    if (Platform.OS === 'web' && canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL();
      onSaveDrawing({ dataUrl, paths });
    } else {
      onSaveDrawing({ paths });
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaView style={[dw.workspace, dw.fullscreenMode]}>
        {/* Workspace Top Bar */}
        <View style={dw.topBar}>
          <TouchableOpacity onPress={onClose} style={dw.backBtn}>
            <Ionicons name="close" size={24} color={colors.textPrimary} />
            <Text style={dw.backText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={dw.title}>🎨 Drawing Workspace</Text>
          <TouchableOpacity onPress={handleDone} style={dw.doneBtn}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={dw.doneText}>Done & Attach</Text>
          </TouchableOpacity>
        </View>

        {/* Canvas Area */}
        <View style={dw.canvasBox}>
          <DrawingCanvas
            ref={canvasRef}
            color={color}
            strokeWidth={strokeWidth}
            tool={tool}
            paths={paths}
            setPaths={setPaths}
          />
        </View>

        {/* Full Paint Toolbar */}
        <CanvasToolbar
          color={color} setColor={setColor}
          strokeWidth={strokeWidth} setStrokeWidth={setStrokeWidth}
          tool={tool} setTool={setTool}
          canvasRef={canvasRef}
          onDone={handleDone}
        />
      </SafeAreaView>
    </Modal>
  );
};

const dw = StyleSheet.create({
  workspace: { flex: 1, backgroundColor: '#FFFFFF' },
  fullscreenMode: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 9999 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#F0EAF5', backgroundColor: '#FFF',
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText: { fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  doneBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 6 },
  doneText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  canvasBox: { flex: 1, backgroundColor: '#FFF', overflow: 'hidden' },
});

// ═══════════════════════════════════════════════════════════════
//   STORY CREATION MODAL (Compact & Scroll-Free)
// ═══════════════════════════════════════════════════════════════
const StoryCreateModal = ({ visible, onClose, onPost, onOpenDrawing, attachedDrawing, attachedImages, onPickImage, onRemoveImage, onRemoveDrawing }) => {
  const [storyText, setStoryText] = useState('');
  const [selectedTag, setSelectedTag] = useState('Healing');
  const [triggerWarning, setTriggerWarning] = useState(false);
  const MAX_CHARS = 5000;

  const resetForm = () => {
    setStoryText(''); setSelectedTag('Healing'); setTriggerWarning(false);
  };

  const handleClose = () => { resetForm(); onClose(); };

  const handlePost = () => {
    if (!storyText.trim() && attachedImages.length === 0 && !attachedDrawing) {
      Alert.alert('Nothing to share', 'Please write your story, attach an image, or create a drawing.');
      return;
    }
    // Story Posts are published freely without AI profanity filtering!
    onPost({
      type: (attachedImages.length > 0 && attachedDrawing) ? 'multi' : attachedImages.length > 1 ? 'multi' : attachedImages.length === 1 ? 'image' : attachedDrawing ? 'drawing' : 'text',
      content: storyText,
      imageUris: attachedImages,
      imageUri: attachedImages[0] || null,
      drawingData: attachedDrawing || null,
      drawingPaths: attachedDrawing?.paths || null,
      tag: selectedTag,
      triggerWarning,
    });
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose} statusBarTranslucent>
      <TouchableOpacity style={sm.backdrop} activeOpacity={1} onPress={handleClose}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={sm.kav}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={sm.box}>

            {/* Header */}
            <View style={sm.header}>
              <Text style={sm.headerTitle}>✍️ Share Your Story</Text>
              <TouchableOpacity onPress={handleClose} style={sm.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">

              {/* Story Input (Large 5000 char textarea) */}
              <View style={sm.inputCard}>
                <View style={sm.cardTop}>
                  <Text style={sm.cardTitle}>Your Story</Text>
                  <Text style={sm.charCounter}>{storyText.length} / {MAX_CHARS}</Text>
                </View>
                <TextInput
                  style={sm.textArea}
                  placeholder="Share your story safely. No judgement. No exposure."
                  placeholderTextColor="#B0A0C0"
                  value={storyText}
                  onChangeText={t => setStoryText(t.slice(0, MAX_CHARS))}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {/* Attachment Actions (Add Image & Draw Buttons) */}
              <View style={sm.attachRow}>
                <TouchableOpacity style={[sm.attachBtn, attachedImages.length > 0 && sm.attachBtnActive]} onPress={onPickImage}>
                  <Ionicons name="image-outline" size={20} color={attachedImages.length > 0 ? colors.primary : colors.textPrimary} />
                  <Text style={[sm.attachBtnText, attachedImages.length > 0 && sm.attachBtnTextActive]}>
                    {attachedImages.length > 0 ? `${attachedImages.length} Image(s) Attached` : 'Add Image'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={[sm.attachBtn, attachedDrawing && sm.attachBtnActive]} onPress={onOpenDrawing}>
                  <Ionicons name="color-palette-outline" size={20} color={attachedDrawing ? colors.primary : colors.textPrimary} />
                  <Text style={[sm.attachBtnText, attachedDrawing && sm.attachBtnTextActive]}>
                    {attachedDrawing ? 'Drawing Attached ✓' : 'Draw'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Attachment Previews */}
              {attachedImages.map((uri, idx) => (
                <View key={idx} style={sm.previewBadge}>
                  <Image source={{ uri }} style={sm.badgeThumb} />
                  <Text style={sm.badgeLabel}>Image {idx + 1} attached</Text>
                  <TouchableOpacity onPress={() => onRemoveImage(idx)} style={{ padding: 4 }}>
                    <Ionicons name="close-circle" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              ))}

              {attachedDrawing && (
                <View style={sm.previewBadge}>
                  {attachedDrawing.dataUrl ? (
                    <Image source={{ uri: attachedDrawing.dataUrl }} style={sm.badgeThumb} />
                  ) : (
                    <Ionicons name="color-palette" size={24} color={colors.primary} />
                  )}
                  <Text style={sm.badgeLabel}>Artwork attached</Text>
                  <TouchableOpacity onPress={onOpenDrawing} style={{ padding: 4, marginRight: 4 }}>
                    <Ionicons name="pencil" size={18} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={onRemoveDrawing} style={{ padding: 4 }}>
                    <Ionicons name="close-circle" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Post Settings */}
              <View style={sm.settingsBox}>
                <Text style={sm.settingsTitle}>Category Tag</Text>
                <View style={sm.tagRow}>
                  {STORY_TAGS.map(tag => (
                    <TouchableOpacity key={tag} onPress={() => setSelectedTag(tag)}
                      style={[sm.tagChip, { backgroundColor: TAG_COLORS[tag] }, selectedTag === tag && sm.tagChipSelected]}>
                      <Text style={[sm.tagChipText, selectedTag === tag && { fontWeight: '800' }]}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={sm.twRow} onPress={() => setTriggerWarning(!triggerWarning)}>
                  <View style={[sm.toggle, triggerWarning && sm.toggleOn]}>
                    <View style={[sm.thumb, triggerWarning && sm.thumbOn]} />
                  </View>
                  <Text style={sm.twLabel}>Add Trigger Warning badge</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Post Button */}
            <View style={sm.footer}>
              <TouchableOpacity style={sm.postBtn} onPress={handlePost}>
                <Ionicons name="send" size={18} color="#fff" />
                <Text style={sm.postBtnText}>Share Anonymously</Text>
              </TouchableOpacity>
            </View>

          </TouchableOpacity>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
};

const sm = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center', alignItems: 'center', padding: 16,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(8px)' } : {}),
  },
  kav: { width: '100%', maxWidth: 640, alignItems: 'center' },
  box: {
    backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%',
    maxHeight: SCREEN_H * 0.88, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3, shadowRadius: 25, elevation: 20,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#F0EAF5', backgroundColor: '#FDFAFF',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  closeBtn: { padding: 6, borderRadius: 20, backgroundColor: '#F5F5F5' },
  inputCard: { backgroundColor: '#FDFAFF', borderRadius: 14, borderWidth: 1, borderColor: '#E8D5F0', padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.primary },
  charCounter: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  textArea: {
    minHeight: 260, maxHeight: 450, fontSize: 16, color: colors.textPrimary,
    lineHeight: 26, textAlignVertical: 'top',
  },
  attachRow: { flexDirection: 'row', gap: 12 },
  attachBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 14, backgroundColor: '#F5F0F8', borderWidth: 1.5, borderColor: '#E0D0E8', gap: 8,
  },
  attachBtnActive: { backgroundColor: '#F3E5F5', borderColor: colors.primary },
  attachBtnText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  attachBtnTextActive: { color: colors.primary },
  previewBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3E5F5',
    padding: 10, borderRadius: 12, gap: 10,
  },
  badgeThumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#DDD' },
  badgeLabel: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.primary },
  settingsBox: { gap: 10 },
  settingsTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  tagChipSelected: { borderColor: colors.textPrimary },
  tagChipText: { fontSize: 12, color: colors.textPrimary, fontWeight: '600' },
  twRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  toggle: { width: 42, height: 24, borderRadius: 12, backgroundColor: '#DDD', padding: 2 },
  toggleOn: { backgroundColor: colors.primary },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  thumbOn: { transform: [{ translateX: 18 }] },
  twLabel: { fontSize: 13, color: colors.textPrimary },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: '#F0EAF5', backgroundColor: '#FDFAFF' },
  postBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.accent, paddingVertical: 15, borderRadius: 30, gap: 10,
  },
  postBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});

// ═══════════════════════════════════════════════════════════════
//   POST THREE-DOT MENU
// ═══════════════════════════════════════════════════════════════
const PostMenu = ({ visible, onClose, onMute, onReport, onDelete, isMine }) => (
  <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
    <TouchableOpacity style={pm.overlay} activeOpacity={1} onPress={onClose}>
      <View style={pm.menu}>
        {isMine ? (
          <TouchableOpacity style={pm.item} onPress={() => { onClose(); onDelete(); }}>
            <Ionicons name="trash-outline" size={18} color={colors.error} />
            <Text style={[pm.itemText, { color: colors.error }]}>Delete my post</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity style={pm.item} onPress={() => { onClose(); onMute(); }}>
              <Ionicons name="volume-mute-outline" size={18} color={colors.textPrimary} />
              <Text style={pm.itemText}>Mute this user</Text>
            </TouchableOpacity>
            <View style={pm.divider} />
            <TouchableOpacity style={pm.item} onPress={() => { onClose(); onReport(); }}>
              <Ionicons name="flag-outline" size={18} color="#E65100" />
              <Text style={[pm.itemText, { color: '#E65100' }]}>Report this post</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  </Modal>
);

const pm = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', alignItems: 'center' },
  menu: { backgroundColor: '#fff', borderRadius: 14, paddingVertical: 8, minWidth: 200, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 12 },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, gap: 12 },
  itemText: { fontSize: 15, color: colors.textPrimary, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginHorizontal: 12 },
});

// ═══════════════════════════════════════════════════════════════
//   COMMENTS BOTTOM SHEET MODAL
// ═══════════════════════════════════════════════════════════════
const CommentsModal = ({ visible, onClose, storyId, comments, onAddComment, commentText, setCommentText, user, onDeleteComment, reportComment, mutedUsers, setTargetMuteAuthor, setShowMuteModal }) => {
  const visibleComments = comments.filter(c => !mutedUsers.includes(c.author));
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={cm.overlay}>
        <TouchableOpacity style={cm.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={cm.sheet}>
          {/* Header */}
          <View style={cm.header}>
            <View style={cm.notch} />
            <View style={cm.headerContent}>
              <Text style={cm.title}>Comments ({visibleComments.length})</Text>
              <TouchableOpacity onPress={onClose} style={cm.closeBtn}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Comments List */}
          <FlatList
            data={visibleComments}
            keyExtractor={item => item.id.toString()}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 16 }}
            renderItem={({ item: c }) => {
              const isMyComment = c.author === user?.id;
              if (c.reportedByMe) {
                return (
                  <View style={cm.commentRow}>
                    <Text style={[cm.commentBody, { color: '#AAA', fontStyle: 'italic' }]}>Comment hidden for review</Text>
                  </View>
                );
              }
              const avatarBg = ['#F48FB1','#CE93D8','#80DEEA','#A5D6A7','#FFE082','#FFAB91'][
                (c.author?.charCodeAt(0) || 0) % 6
              ];
              return (
                <View style={cm.commentRow}>
                  <View style={[cm.avatar, { backgroundColor: avatarBg }]}>
                    <Text style={cm.avatarText}>{(c.author || 'S')[0].toUpperCase()}</Text>
                  </View>
                  <View style={cm.commentContent}>
                    <Text style={cm.commentAuthor}>{c.author}</Text>
                    <Text style={cm.commentBody}>{c.text}</Text>
                  </View>
                  <View style={cm.actions}>
                    {isMyComment ? (
                      <TouchableOpacity onPress={() => onDeleteComment(storyId, c.id)} style={cm.actionBtn}>
                        <Ionicons name="trash-outline" size={16} color={colors.error} />
                      </TouchableOpacity>
                    ) : (
                      <>
                        <TouchableOpacity onPress={() => { setTargetMuteAuthor(c.author); setShowMuteModal(true); }} style={cm.actionBtn}>
                          <Ionicons name="volume-mute-outline" size={16} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => reportComment(storyId, c.id)} style={cm.actionBtn}>
                          <Ionicons name="flag-outline" size={15} color={colors.textSecondary} />
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={cm.empty}>
                <Ionicons name="chatbubbles-outline" size={48} color="#D0C0E0" />
                <Text style={cm.emptyText}>No comments yet. Support your sister by commenting.</Text>
              </View>
            }
          />

          {/* Sticky Input */}
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 44 : 0}>
            <View style={cm.inputRow}>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Add a supportive comment..."
                placeholderTextColor={colors.textSecondary}
                style={cm.input}
                maxLength={500}
                multiline
              />
              <TouchableOpacity onPress={() => onAddComment(storyId)} style={cm.sendBtn} disabled={!commentText.trim()}>
                <Text style={[cm.sendBtnText, !commentText.trim() && { opacity: 0.4 }]}>Post</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </View>
    </Modal>
  );
};

const cm = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '75%', overflow: 'hidden' },
  header: { alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0EAF5', backgroundColor: '#FFF' },
  notch: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#E0D0E8', marginTop: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingHorizontal: 20, paddingVertical: 14 },
  title: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  closeBtn: { padding: 4 },
  commentRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 12, fontWeight: '800', color: '#FFF' },
  commentContent: { flex: 1, gap: 2 },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  commentBody: { fontSize: 14, color: colors.textPrimary, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 4 },
  actionBtn: { padding: 6 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 40 },
  inputRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F0EAF5', backgroundColor: '#FFF', gap: 10 },
  input: { flex: 1, backgroundColor: '#F5F0F8', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, fontSize: 14, color: colors.textPrimary, maxHeight: 100 },
  sendBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  sendBtnText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
});

// ═══════════════════════════════════════════════════════════════
//   POST MEDIA CAROUSEL (Handles dynamic width & multiple images/drawings)
// ═══════════════════════════════════════════════════════════════
const PostCarousel = ({ imageUris, drawingData, drawingPaths }) => {
  const [width, setWidth] = useState(0);
  const mediaItems = [];
  if (imageUris && imageUris.length > 0) {
    imageUris.forEach(uri => mediaItems.push({ type: 'image', uri }));
  }
  if (drawingData || drawingPaths) {
    mediaItems.push({ type: 'drawing', data: drawingData, paths: drawingPaths });
  }

  if (mediaItems.length === 0) return null;

  return (
    <View 
      style={feed.fixedImageFrame} 
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setWidth(w);
      }}
    >
      {width > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ width: '100%', height: '100%' }}
        >
          {mediaItems.map((media, index) => (
            <View key={index} style={{ width: width, height: '100%', justifyContent: 'center', alignItems: 'center' }}>
              {media.type === 'image' ? (
                <Image source={{ uri: media.uri }} style={feed.postImage} resizeMode="contain" />
              ) : media.data?.dataUrl ? (
                <Image source={{ uri: media.data.dataUrl }} style={feed.postImage} resizeMode="contain" />
              ) : media.paths ? (
                <Svg style={StyleSheet.absoluteFill}>
                  {media.paths.map((p, i) => (
                    <Path key={i} d={p.path} stroke={p.color} strokeWidth={p.strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  ))}
                </Svg>
              ) : null}
            </View>
          ))}
        </ScrollView>
      )}
      {mediaItems.length > 1 && (
        <View style={{ position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>Swipe to view ↔</Text>
        </View>
      )}
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════
//   MAIN SCREEN
// ═══════════════════════════════════════════════════════════════
export default function StorySharingScreen({ navigation }) {
  const { stories, setStories, user, mutedUsers, setMutedUsers } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDrawingWorkspace, setShowDrawingWorkspace] = useState(false);
  const [attachedImages, setAttachedImages] = useState([]);
  const [attachedDrawing, setAttachedDrawing] = useState(null);
  const [drawingPaths, setDrawingPaths] = useState([]);

  const [commentText, setCommentText] = useState('');
  const [commentingOn, setCommentingOn] = useState(null);
  const [promptIdx, setPromptIdx] = useState(0);
  const [welcomeText, setWelcomeText] = useState(WELCOME_MESSAGES[0]);
  const [hiddenComments, setHiddenComments] = useState(new Set());

  // Post Modals
  const [showMuteModal, setShowMuteModal] = useState(false);
  const [targetMuteAuthor, setTargetMuteAuthor] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [targetReportId, setTargetReportId] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [revealedReports, setRevealedReports] = useState([]);
  const [postMenuId, setPostMenuId] = useState(null);

  // Audio
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [sound, setSound] = useState();

  useEffect(() => {
    setWelcomeText(WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)]);
  }, []);
  useEffect(() => { return sound ? () => sound.unloadAsync() : undefined; }, [sound]);

  const toggleComments = (id) => {
    setHiddenComments(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleLike = (id) => {
    setStories(stories.map(s => s.id === id ? { ...s, likes: s.liked ? s.likes - 1 : s.likes + 1, liked: !s.liked } : s));
  };

  const playAudio = async (id, uri) => {
    if (isPlaying && playingId === id) {
      if (sound) await sound.stopAsync();
      setIsPlaying(false); setPlayingId(null); return;
    }
    if (sound) await sound.unloadAsync();
    setIsPlaying(true); setPlayingId(id);
    const { sound: ns } = await Audio.Sound.createAsync({ uri }, { rate: 1.22, shouldCorrectPitch: false });
    setSound(ns); await ns.playAsync();
    ns.setOnPlaybackStatusUpdate(s => { if (s.didJustFinish) { setIsPlaying(false); setPlayingId(null); } });
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 1 });
    if (!result.canceled) {
      setAttachedImages([...attachedImages, result.assets[0].uri]);
    }
  };

  const handlePost = (payload) => {
    setStories([{
      id: Date.now().toString(),
      author: user?.id || 'Anonymous Sister',
      timestamp: new Date().toISOString(),
      likes: 0, liked: false, comments: [],
      ...payload,
    }, ...stories]);
    setAttachedImages([]);
    setAttachedDrawing(null);
    setDrawingPaths([]);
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

  // RESTORED: Comments Moderation
  const addComment = (storyId) => {
    const msg = commentText.trim();
    if (!msg) return;
    if (isCommentToxic(msg)) {
      Alert.alert(
        'Comment Moderation 🛡️',
        'To maintain a supportive, healing space for everyone, personal attacks, insults, and toxic comments are not permitted. Please offer kindness or support.'
      );
      return;
    }
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: [...(s.comments || []), { id: Date.now(), text: msg, author: user?.id || 'Sister' }] } : s));
    setCommentText(''); setCommentingOn(null);
  };

  const deleteComment = (storyId, commentId) => {
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: s.comments.filter(c => c.id !== commentId) } : s));
  };

  const reportComment = (storyId, commentId) => {
    setStories(stories.map(s => s.id === storyId
      ? { ...s, comments: s.comments.map(c => c.id === commentId ? { ...c, reportedByMe: true } : c) } : s));
    Alert.alert('Comment Reported', 'Comment flagged for review.');
  };

  const postMenuStory = stories.find(s => s.id === postMenuId);

  // ── Instagram-style Feed Card (Fixed Aspect Ratio Image Container) ───────────
  const renderStory = ({ item }) => {
    const visibleComments = (item.comments || []).filter(c => !mutedUsers.includes(c.author));
    const isMine = item.author === user?.id;
    const isPlayingThis = isPlaying && playingId === item.id;
    const commentsHidden = hiddenComments.has(item.id);
    const isReported = item.reportedByMe && !revealedReports.includes(item.id);
    const avatarBg = ['#F48FB1','#CE93D8','#80DEEA','#A5D6A7','#FFE082','#FFAB91'][
      (item.author?.charCodeAt(0) || 0) % 6
    ];

    if (isReported) {
      return (
        <View style={feed.card}>
          <View style={feed.reportedRow}>
            <Ionicons name="eye-off-outline" size={16} color="#E65100" />
            <Text style={feed.reportedText}>Post hidden — "{item.reportReason}"</Text>
          </View>
          <TouchableOpacity onPress={() => setRevealedReports([...revealedReports, item.id])} style={feed.revealBtn}>
            <Text style={feed.revealText}>Reveal anyway</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={feed.card}>
        {/* Trigger warning badge */}
        {item.triggerWarning && (
          <View style={feed.twBadge}>
            <Ionicons name="warning-outline" size={14} color="#B71C1C" />
            <Text style={feed.twText}>Trigger Warning</Text>
          </View>
        )}

        {/* Card Header */}
        <View style={feed.cardHeader}>
          <View style={[feed.avatar, { backgroundColor: avatarBg }]}>
            <Text style={feed.avatarText}>{(item.author || 'S')[0].toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={feed.author}>{item.author}</Text>
            <View style={[feed.tagPill, { backgroundColor: TAG_COLORS[item.tag] || '#F3E5F5' }]}>
              <Text style={feed.tagPillText}>{item.tag}</Text>
            </View>
          </View>
          {/* Three-Dot Menu (Post actions ONLY) */}
          <TouchableOpacity onPress={() => setPostMenuId(item.id)} style={feed.dotsBtn}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Text Content */}
        {item.content ? (
          <View style={feed.textBody}>
            <Text style={feed.storyText}>{item.content}</Text>
          </View>
        ) : null}

        {/* Media Carousel (Images & Drawings) */}
        {(item.imageUris || item.imageUri || item.drawingData || item.drawingPaths) ? (
          <PostCarousel
            imageUris={item.imageUris || (item.imageUri ? [item.imageUri] : [])}
            drawingData={item.drawingData}
            drawingPaths={item.drawingPaths}
          />
        ) : null}

        {/* Voice Content */}
        {item.type === 'voice' && (
          <View style={feed.voiceRow}>
            <TouchableOpacity onPress={() => playAudio(item.id, item.audioUri)} style={[feed.playBtn, isPlayingThis && { backgroundColor: '#E91E63' }]}>
              <Ionicons name={isPlayingThis ? 'stop' : 'play'} size={20} color="#fff" />
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={feed.voiceLabel}>{isPlayingThis ? 'Playing (pitch-altered)...' : 'Voice Note — tap to play'}</Text>
              <View style={feed.waveRow}>
                {[...Array(20)].map((_, i) => <View key={i} style={[feed.wavebar, { height: 4 + Math.abs(Math.sin(i * 1.2) * 18), opacity: isPlayingThis ? 1 : 0.3 }]} />)}
              </View>
            </View>
          </View>
        )}

        {/* Action Bar */}
        <View style={feed.actionBar}>
          <TouchableOpacity onPress={() => toggleLike(item.id)} style={feed.actionBtn}>
            <Ionicons name={item.liked ? 'heart' : 'heart-outline'} size={26} color={item.liked ? '#E91E63' : colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setCommentingOn(item.id)} style={feed.actionBtn}>
            <Ionicons name="chatbubble-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Likes & Comment Count Links (Completely Hidden Inline Comments) */}
        <View style={feed.cardBody}>
          {item.likes > 0 && (
            <Text style={feed.likeCount}>❤️ {item.likes} {item.likes === 1 ? 'sister' : 'sisters'} showed love</Text>
          )}

          {visibleComments.length > 0 ? (
            <TouchableOpacity onPress={() => setCommentingOn(item.id)} style={{ marginTop: 6 }}>
              <Text style={feed.showCommentsLink}>View all {visibleComments.length} comment{visibleComments.length !== 1 ? 's' : ''}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setCommentingOn(item.id)} style={{ marginTop: 6 }}>
              <Text style={feed.showCommentsLink}>Add a supportive comment...</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  // ─── Main Render ────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={sc.screen}>
      {/* Top Header */}
      <View style={sc.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={sc.headerTitle}>Sanctuary Stories</Text>
        <TouchableOpacity onPress={() => setShowCreateModal(true)} style={sc.addBtn}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Welcome Banner */}
      <View style={sc.welcomeBanner}>
        <Text style={sc.welcomeTitle}>You are safe here 🌸</Text>
        <Text style={sc.welcomeText}>{welcomeText}</Text>
      </View>

      {/* Prompt Bar */}
      <TouchableOpacity style={sc.promptRow} onPress={() => setPromptIdx((promptIdx + 1) % PROMPTS.length)}>
        <Ionicons name="sparkles" size={15} color={colors.secondary} />
        <Text style={sc.promptText}>{PROMPTS[promptIdx]}</Text>
        <Ionicons name="chevron-forward" size={15} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* Stories Feed */}
      <FlatList
        data={stories.filter(s => !mutedUsers.includes(s.author))}
        keyExtractor={item => item.id}
        renderItem={renderStory}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        ItemSeparatorComponent={() => <View style={{ height: 6, backgroundColor: '#F0F0F0' }} />}
        style={showCreateModal ? { filter: 'blur(4px)', opacity: 0.6 } : undefined}
        pointerEvents={showCreateModal ? 'none' : 'auto'}
        ListEmptyComponent={
          <View style={sc.emptyState}>
            <Text style={sc.emptyIcon}>🌺</Text>
            <Text style={sc.emptyTitle}>Be the first to share</Text>
            <Text style={sc.emptySubtitle}>Tap + to share your story. You are not alone.</Text>
            <TouchableOpacity style={sc.emptyBtn} onPress={() => setShowCreateModal(true)}>
              <Text style={sc.emptyBtnText}>Share Your Story</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Compact Story Creation Modal */}
      <StoryCreateModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPost={handlePost}
        onOpenDrawing={() => setShowDrawingWorkspace(true)}
        attachedDrawing={attachedDrawing}
        attachedImages={attachedImages}
        onPickImage={handlePickImage}
        onRemoveImage={(idx) => setAttachedImages(attachedImages.filter((_, i) => i !== idx))}
        onRemoveDrawing={() => { setAttachedDrawing(null); setDrawingPaths([]); }}
      />

      {/* Instagram-style Comments Sheet Modal */}
      <CommentsModal
        visible={commentingOn !== null}
        onClose={() => setCommentingOn(null)}
        storyId={commentingOn}
        comments={stories.find(s => s.id === commentingOn)?.comments || []}
        onAddComment={addComment}
        commentText={commentText}
        setCommentText={setCommentText}
        user={user}
        onDeleteComment={deleteComment}
        reportComment={reportComment}
        mutedUsers={mutedUsers}
        setTargetMuteAuthor={setTargetMuteAuthor}
        setShowMuteModal={setShowMuteModal}
      />

      {/* Dedicated Full-Screen Drawing Workspace */}
      <DedicatedDrawingWorkspace
        visible={showDrawingWorkspace}
        onClose={() => setShowDrawingWorkspace(false)}
        onSaveDrawing={(drawingData) => setAttachedDrawing(drawingData)}
        paths={drawingPaths}
        setPaths={setDrawingPaths}
      />

      {/* Post Three-Dot Menu */}
      <PostMenu
        visible={!!postMenuId}
        onClose={() => setPostMenuId(null)}
        isMine={postMenuStory?.author === user?.id}
        onMute={() => { setTargetMuteAuthor(postMenuStory?.author || ''); setShowMuteModal(true); }}
        onReport={() => { setTargetReportId(postMenuId); setShowReportModal(true); }}
        onDelete={() => { setTargetDeleteId(postMenuId); setShowDeleteModal(true); }}
      />

      {/* Mute Modal */}
      <Modal transparent visible={showMuteModal} animationType="fade">
        <View style={sc.overlay}>
          <View style={sc.modalBox}>
            <Ionicons name="volume-mute" size={36} color={colors.textSecondary} />
            <Text style={sc.modalTitle}>Mute this user?</Text>
            <Text style={sc.modalBody}>
              All posts and comments from <Text style={{ fontWeight: '800' }}>{targetMuteAuthor}</Text> will be hidden from YOUR feed only. They won't be notified. You can unmute anytime in Settings → Privacy → Muted Users.
            </Text>
            <View style={sc.modalRow}>
              <TouchableOpacity style={sc.modalCancel} onPress={() => setShowMuteModal(false)}><Text style={sc.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={sc.modalConfirm} onPress={confirmMute}><Text style={sc.confirmText}>Mute User</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Modal */}
      <Modal transparent visible={showDeleteModal} animationType="fade">
        <View style={sc.overlay}>
          <View style={sc.modalBox}>
            <Ionicons name="trash" size={36} color={colors.error} />
            <Text style={sc.modalTitle}>Delete Story?</Text>
            <Text style={sc.modalBody}>This will permanently remove your story.</Text>
            <View style={sc.modalRow}>
              <TouchableOpacity style={sc.modalCancel} onPress={() => setShowDeleteModal(false)}><Text style={sc.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[sc.modalConfirm, { backgroundColor: colors.error }]} onPress={deleteStory}><Text style={sc.confirmText}>Delete</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal transparent visible={showReportModal} animationType="fade">
        <View style={sc.overlay}>
          <View style={sc.modalBox}>
            <Ionicons name="flag" size={36} color="#E65100" />
            <Text style={sc.modalTitle}>Report Post 🛡️</Text>
            <Text style={sc.modalBody}>Select a reason:</Text>
            {['Spam or Scam', 'Targeted Harassment of a User', 'Organising Real-World Harm', 'Illegal Content'].map(r => (
              <TouchableOpacity key={r} onPress={() => setReportReason(r)}
                style={[sc.reasonBtn, reportReason === r && { borderColor: colors.primary, backgroundColor: '#F3E5F5' }]}>
                <Ionicons name={reportReason === r ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={reportReason === r ? colors.primary : colors.textSecondary} />
                <Text style={[sc.reasonText, reportReason === r && { color: colors.primary, fontWeight: '700' }]}>{r}</Text>
              </TouchableOpacity>
            ))}
            <View style={sc.modalRow}>
              <TouchableOpacity style={sc.modalCancel} onPress={() => { setShowReportModal(false); setReportReason(''); }}><Text style={sc.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[sc.modalConfirm, { backgroundColor: '#E65100', opacity: reportReason ? 1 : 0.4 }]} onPress={submitReport} disabled={!reportReason}><Text style={sc.confirmText}>Report</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ═══════════════════════════════════════════════════════════════
//   FEED STYLES
// ═══════════════════════════════════════════════════════════════
const feed = StyleSheet.create({
  card: { backgroundColor: '#fff' },
  twBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFEBEE', paddingHorizontal: 14, paddingVertical: 6, gap: 6 },
  twText: { fontSize: 12, color: '#B71C1C', fontWeight: '700' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  author: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
  tagPill: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tagPillText: { fontSize: 10, fontWeight: '700', color: colors.textPrimary },
  dotsBtn: { padding: 8 },
  textBody: { paddingHorizontal: 14, paddingBottom: 10 },
  storyText: { fontSize: 15, color: colors.textPrimary, lineHeight: 25 },

  // Instagram-style fixed frame image container (letterboxing, no stretching)
  fixedImageFrame: {
    width: '100%',
    height: Math.min(380, SCREEN_W),
    backgroundColor: '#F5F5F7',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  postImage: { width: '100%', height: '100%' },

  voiceRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 14, marginVertical: 6, backgroundColor: '#F9F5FB', borderRadius: 14, padding: 14 },
  playBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  voiceLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: 6 },
  waveRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  wavebar: { width: 3, backgroundColor: colors.primary, borderRadius: 2 },
  actionBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4 },
  actionBtn: { padding: 7 },
  toggleCommentsBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#F5F5F5' },
  toggleCommentsText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  cardBody: { paddingHorizontal: 14, paddingBottom: 14 },
  likeCount: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 4 },
  commentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 3 },
  commentBody: { flex: 1, fontSize: 14, color: colors.textPrimary, lineHeight: 20, marginRight: 8 },
  commentAuthor: { fontWeight: '800', color: colors.textPrimary },
  commentAction: { padding: 4, marginLeft: 4 },
  showCommentsLink: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', marginTop: 2 },
  commentInput: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 0.5, borderTopColor: '#EEE', marginTop: 10, paddingTop: 10, gap: 10 },
  avatarSm: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  avatarSmText: { fontSize: 12, fontWeight: '800', color: '#fff' },
  commentTextInput: { flex: 1, fontSize: 14, color: colors.textPrimary, backgroundColor: '#F5F5F5', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  postCommentBtn: { fontSize: 14, fontWeight: '800', color: colors.primary },
  reportedRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E0', padding: 14, gap: 8 },
  reportedText: { fontSize: 13, color: '#E65100', flex: 1 },
  revealBtn: { marginHorizontal: 14, marginVertical: 8, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: '#FFE0B2', borderRadius: 12, alignSelf: 'flex-start' },
  revealText: { color: '#E65100', fontWeight: '700', fontSize: 12 },
});

// ═══════════════════════════════════════════════════════════════
//   SCREEN STYLES
// ═══════════════════════════════════════════════════════════════
const sc = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#E0E0E0' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  addBtn: { backgroundColor: colors.accent, padding: 7, borderRadius: 20 },
  welcomeBanner: { backgroundColor: '#FDF5FB', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: '#E8D5F0' },
  welcomeTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginBottom: 3 },
  welcomeText: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  promptRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#E0E0E0', gap: 10 },
  promptText: { flex: 1, fontSize: 13, color: colors.textPrimary, fontStyle: 'italic' },
  emptyState: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 30 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  emptyBtn: { backgroundColor: colors.accent, paddingHorizontal: 28, paddingVertical: 13, borderRadius: 30 },
  emptyBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 420, alignItems: 'center' },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.textPrimary, marginTop: 12, marginBottom: 8, textAlign: 'center' },
  modalBody: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  modalRow: { flexDirection: 'row', gap: 12, width: '100%' },
  modalCancel: { flex: 1, backgroundColor: '#F5F5F5', paddingVertical: 13, borderRadius: 25, alignItems: 'center' },
  cancelText: { color: colors.textSecondary, fontWeight: '700' },
  modalConfirm: { flex: 1, backgroundColor: colors.accent, paddingVertical: 13, borderRadius: 25, alignItems: 'center' },
  confirmText: { color: '#fff', fontWeight: '700' },
  reasonBtn: { flexDirection: 'row', alignItems: 'center', width: '100%', padding: 11, borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 8, gap: 10, backgroundColor: '#FAFAFA' },
  reasonText: { fontSize: 13, color: colors.textPrimary, flex: 1 },
});
