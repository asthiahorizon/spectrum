import { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G, Path } from 'react-native-svg';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Maximize2,
  Vibrate,
  Volume2,
  VolumeX,
  Trash2,
  X,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../../src/storage';
import { TimerPreset, defaultTimerPresets } from '../../src/seed';

const PRESET_COLORS = ['#A78BFA', '#FDBA74', '#6EE7B7', '#7DD3FC', '#F472B6', '#818CF8'];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function TimerScreen() {
  const router = useRouter();
  const [presets, setPresets] = useState<TimerPreset[]>([]);
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [activeColor, setActiveColor] = useState(colors.primary);
  const [haptics, setHaptics] = useState(true);
  const [sound, setSound] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // create form
  const [newName, setNewName] = useState('');
  const [newMin, setNewMin] = useState('20');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);

  const loadPresets = useCallback(async () => {
    const p = await loadJSON<TimerPreset[]>(KEYS.TIMER_PRESETS, defaultTimerPresets);
    setPresets(p);
  }, []);

  useFocusEffect(useCallback(() => { loadPresets(); }, [loadPresets]));
  useEffect(() => { loadPresets(); }, [loadPresets]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        if (mode === 'countdown') {
          setRemaining((r) => {
            if (r <= 1) {
              setRunning(false);
              if (haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              return 0;
            }
            return r - 1;
          });
        } else {
          setRemaining((r) => r + 1);
        }
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, mode, haptics]);

  const startWith = (preset: TimerPreset) => {
    setMode('countdown');
    setDuration(preset.durationSec);
    setRemaining(preset.durationSec);
    setActiveColor(preset.color);
    setRunning(true);
    if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePlayPause = () => {
    if (!running && mode === 'countdown' && remaining === 0) setRemaining(duration);
    if (mode === 'stopwatch' && !running && remaining === 0) setRemaining(0);
    setRunning((r) => !r);
    if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(mode === 'countdown' ? duration : 0);
  };

  const switchMode = (m: 'countdown' | 'stopwatch') => {
    setRunning(false);
    setMode(m);
    setRemaining(m === 'countdown' ? duration : 0);
  };

  const savePreset = async () => {
    const minutes = parseInt(newMin, 10);
    if (!newName.trim() || isNaN(minutes) || minutes <= 0) return;
    const np: TimerPreset = {
      id: uid(),
      name: newName.trim(),
      durationSec: minutes * 60,
      color: newColor,
      icon: 'star',
    };
    const updated = [np, ...presets];
    setPresets(updated);
    await saveJSON(KEYS.TIMER_PRESETS, updated);
    setShowCreate(false);
    setNewName('');
    setNewMin('20');
    setNewColor(PRESET_COLORS[0]);
  };

  const deletePreset = async (id: string) => {
    const updated = presets.filter((p) => p.id !== id);
    setPresets(updated);
    await saveJSON(KEYS.TIMER_PRESETS, updated);
  };

  const progress =
    mode === 'countdown'
      ? duration > 0
        ? remaining / duration
        : 0
      : 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Timer visuel</Text>
        <Text style={styles.subtitle}>Une cache douce qui diminue avec le temps.</Text>

        {/* Mode switch */}
        <View style={styles.modeSwitch}>
          <ModePill
            active={mode === 'countdown'}
            label="Compte à rebours"
            onPress={() => switchMode('countdown')}
            testID="timer-mode-countdown"
          />
          <ModePill
            active={mode === 'stopwatch'}
            label="Chronomètre"
            onPress={() => switchMode('stopwatch')}
            testID="timer-mode-stopwatch"
          />
        </View>

        {/* Visual timer */}
        <View style={styles.visualWrap}>
          <TimerCircle
            progress={progress}
            color={activeColor}
            text={fmt(remaining)}
          />
        </View>

        <View style={{ height: 60 }} />

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleReset}
            testID="timer-reset"
          >
            <RotateCcw color={colors.textSecondary} size={22} strokeWidth={1.5} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.playBtn, { backgroundColor: activeColor + '30', borderColor: activeColor + '60' }]}
            onPress={handlePlayPause}
            testID="timer-play-pause"
          >
            {running ? (
              <Pause color={activeColor} size={32} strokeWidth={1.5} />
            ) : (
              <Play color={activeColor} size={32} strokeWidth={1.5} style={{ marginLeft: 4 }} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push({ pathname: '/timer-fullscreen', params: { dur: String(duration), color: activeColor } })}
            testID="timer-fullscreen"
          >
            <Maximize2 color={colors.textSecondary} size={22} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        {/* Toggles */}
        <View style={styles.toggles}>
          <View style={styles.toggleRow}>
            <Vibrate color={colors.textMuted} size={18} strokeWidth={1.5} />
            <Text style={styles.toggleLabel}>Vibrations douces</Text>
            <Switch
              value={haptics}
              onValueChange={setHaptics}
              trackColor={{ false: colors.surfaceElev, true: colors.primary }}
              thumbColor={colors.text}
              testID="timer-haptics-toggle"
            />
          </View>
          <View style={styles.toggleRow}>
            {sound ? (
              <Volume2 color={colors.textMuted} size={18} strokeWidth={1.5} />
            ) : (
              <VolumeX color={colors.textMuted} size={18} strokeWidth={1.5} />
            )}
            <Text style={styles.toggleLabel}>Son léger</Text>
            <Switch
              value={sound}
              onValueChange={setSound}
              trackColor={{ false: colors.surfaceElev, true: colors.primary }}
              thumbColor={colors.text}
              testID="timer-sound-toggle"
            />
          </View>
        </View>

        {/* Presets */}
        <View style={styles.presetsHeader}>
          <Text style={styles.sectionTitle}>Mes presets</Text>
          <TouchableOpacity
            onPress={() => setShowCreate(true)}
            style={styles.addBtn}
            testID="timer-add-preset"
          >
            <Plus color={colors.primary} size={18} strokeWidth={1.5} />
            <Text style={styles.addBtnText}>Nouveau</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.presetGrid}>
          {presets.map((p) => (
            <View key={p.id} style={styles.presetCardWrap}>
              <Pressable
                style={[styles.presetCard, { borderColor: p.color + '40' }]}
                onPress={() => startWith(p)}
                testID={`timer-preset-${p.id}`}
              >
                <View style={[styles.presetDot, { backgroundColor: p.color }]} />
                <Text style={styles.presetName}>{p.name}</Text>
                <Text style={styles.presetTime}>{Math.round(p.durationSec / 60)} min</Text>
              </Pressable>
              <TouchableOpacity
                style={styles.presetDelete}
                onPress={() => deletePreset(p.id)}
                testID={`timer-delete-${p.id}`}
              >
                <Trash2 color={colors.textFaint} size={14} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Create preset modal */}
      <Modal visible={showCreate} animationType="fade" transparent onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouveau preset</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)} testID="timer-modal-close">
                <X color={colors.textMuted} size={22} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nom</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="ex : Méditation"
              placeholderTextColor={colors.textFaint}
              testID="timer-input-name"
            />

            <Text style={styles.label}>Durée (minutes)</Text>
            <TextInput
              style={styles.input}
              value={newMin}
              onChangeText={setNewMin}
              keyboardType="number-pad"
              placeholderTextColor={colors.textFaint}
              testID="timer-input-minutes"
            />

            <Text style={styles.label}>Couleur</Text>
            <View style={styles.colorRow}>
              {PRESET_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setNewColor(c)}
                  style={[
                    styles.colorChip,
                    { backgroundColor: c },
                    newColor === c && styles.colorChipActive,
                  ]}
                  testID={`timer-color-${c}`}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={savePreset} testID="timer-save-preset">
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ModePill({ active, label, onPress, testID }: { active: boolean; label: string; onPress: () => void; testID: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.modePill, active && styles.modePillActive]}
      testID={testID}
    >
      <Text style={[styles.modePillText, active && styles.modePillTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function TimerCircle({
  progress,
  color,
  text,
  size = 280,
}: {
  progress: number;
  color: string;
  text: string;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - 16) / 2;
  // Quarter Timer: red sector (pie slice) that shrinks counter-clockwise as time passes
  const safe = Math.max(0.0001, Math.min(0.9999, progress));
  const angle = safe * 360;
  const angleRad = (angle - 90) * (Math.PI / 180);
  const ex = cx + r * Math.cos(angleRad);
  const ey = cy + r * Math.sin(angleRad);
  const largeArc = angle > 180 ? 1 : 0;
  const path =
    progress >= 1
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.001} ${cy - r} Z`
      : `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${ex} ${ey} Z`;

  const RED = '#DC2626';

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {/* Outer thin ring (clock face) */}
        <Circle cx={cx} cy={cy} r={r} fill={colors.surface} stroke={colors.borderStrong} strokeWidth={2} />
        {/* Tick marks every 5 minutes */}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 - 90) * (Math.PI / 180);
          const x1 = cx + (r - 8) * Math.cos(a);
          const y1 = cy + (r - 8) * Math.sin(a);
          const x2 = cx + r * Math.cos(a);
          const y2 = cy + r * Math.sin(a);
          return (
            <G key={i}>
              <Path
                d={`M ${x1} ${y1} L ${x2} ${y2}`}
                stroke={colors.textFaint}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </G>
          );
        })}
        {/* Red sector showing remaining time */}
        {progress > 0 && (
          <Path d={path} fill={RED} fillOpacity={0.85} />
        )}
        {/* Center dot */}
        <Circle cx={cx} cy={cy} r={5} fill={colors.text} />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center', bottom: -54 }}>
        <Text style={styles.timerText} testID="timer-display">{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },

  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 4,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modePill: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: radius.pill,
  },
  modePillActive: { backgroundColor: colors.surfaceElev },
  modePillText: { ...typography.bodySmall, color: colors.textMuted },
  modePillTextActive: { color: colors.text },

  visualWrap: { alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.lg },
  timerText: { fontSize: 56, fontWeight: '300', color: colors.text, letterSpacing: -1 },

  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  iconBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtn: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  toggles: {
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toggleLabel: { ...typography.body, color: colors.textSecondary, flex: 1 },

  presetsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  addBtnText: { ...typography.bodySmall, color: colors.primary },

  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  presetCardWrap: { width: '47%', position: 'relative' },
  presetCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    minHeight: 100,
    justifyContent: 'space-between',
  },
  presetDot: { width: 10, height: 10, borderRadius: 5 },
  presetName: { ...typography.body, color: colors.text, marginTop: spacing.sm },
  presetTime: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  presetDelete: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  modalTitle: { ...typography.h2, color: colors.text },
  label: { ...typography.caption, color: colors.textMuted, marginTop: spacing.md, marginBottom: spacing.xs, textTransform: 'uppercase', letterSpacing: 1 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
  },
  colorRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  colorChip: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  colorChipActive: { borderColor: colors.text },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
