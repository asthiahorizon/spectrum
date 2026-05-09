import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import Slider from '@react-native-community/slider';
import { X, Plus, Trash2, Sparkles, AlertTriangle, Edit3 } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { Experience } from '../src/seed';
import { usePlan, FREE_LIMITS } from '../src/plan';

const EMOTIONS = ['joie', 'calme', 'fatigue', 'colère', 'tristesse', 'frustration', 'gratitude', 'anxiété', 'soulagement'];
const ADAPTATIONS = ['casque', 'pause', 'isolement', 'eau', 'mouvement', 'respiration', 'stim', 'lumière douce', 'distance'];

export default function Experiences() {
  const router = useRouter();
  const { isPlus } = usePlan();
  const [items, setItems] = useState<Experience[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'regulante' | 'deregulante'>('all');

  // form
  const [type, setType] = useState<'regulante' | 'deregulante'>('regulante');
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [context, setContext] = useState('');
  const [feeling, setFeeling] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  const [adaptations, setAdaptations] = useState<string[]>([]);
  const [social, setSocial] = useState(50);
  const [sensory, setSensory] = useState(50);
  const [cognitive, setCognitive] = useState(50);

  const load = useCallback(async () => {
    const e = await loadJSON<Experience[]>(KEYS.EXPERIENCES, []);
    // migrate old gauges (overload/safety/fatigue/energy) to defaults if missing
    const migrated = e.map((it: Experience & { gauges: Record<string, number> }) => {
      const g = it.gauges || {};
      return {
        ...it,
        gauges: {
          social: g.social ?? 50,
          sensory: g.sensory ?? 50,
          cognitive: g.cognitive ?? 50,
        },
      };
    }) as Experience[];
    setItems(migrated);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((i) => i.type === filter);
  }, [items, filter]);

  const patterns = useMemo(() => {
    if (items.length < 2) return null;
    const placeCounts: Record<string, { reg: number; dereg: number }> = {};
    const triggerEmotions: Record<string, number> = {};
    items.forEach((it) => {
      if (it.place) {
        if (!placeCounts[it.place]) placeCounts[it.place] = { reg: 0, dereg: 0 };
        if (it.type === 'regulante') placeCounts[it.place].reg += 1;
        else placeCounts[it.place].dereg += 1;
      }
      if (it.type === 'deregulante') {
        it.emotions.forEach((e) => { triggerEmotions[e] = (triggerEmotions[e] || 0) + 1; });
      }
    });
    const topReg = Object.entries(placeCounts).sort((a, b) => b[1].reg - a[1].reg).filter(([, v]) => v.reg >= 2)[0];
    const topDereg = Object.entries(placeCounts).sort((a, b) => b[1].dereg - a[1].dereg).filter(([, v]) => v.dereg >= 2)[0];
    const topEmo = Object.entries(triggerEmotions).sort((a, b) => b[1] - a[1])[0];
    return { topReg, topDereg, topEmo };
  }, [items]);

  const openCreate = () => {
    if (!isPlus && items.length >= FREE_LIMITS.experiences) {
      router.push('/paywall');
      return;
    }
    setEditingId(null);
    setType('regulante');
    setTitle(''); setPlace(''); setContext(''); setFeeling('');
    setEmotions([]); setAdaptations([]);
    setSocial(50); setSensory(50); setCognitive(50);
    setShowCreate(true);
  };

  const openEdit = (it: Experience) => {
    setEditingId(it.id);
    setType(it.type);
    setTitle(it.title); setPlace(it.place); setContext(it.context); setFeeling(it.feeling);
    setEmotions([...it.emotions]); setAdaptations([...it.adaptations]);
    setSocial(it.gauges.social); setSensory(it.gauges.sensory); setCognitive(it.gauges.cognitive);
    setShowCreate(true);
  };

  const toggle = (arr: string[], setArr: (v: string[]) => void, val: string) => {
    if (arr.includes(val)) setArr(arr.filter((x) => x !== val));
    else setArr([...arr, val]);
  };

  const save = async () => {
    if (!title.trim()) return;
    let updated: Experience[];
    if (editingId) {
      updated = items.map((i) => i.id === editingId ? {
        ...i,
        type, title: title.trim(), place: place.trim(),
        context: context.trim(), feeling: feeling.trim(),
        emotions, adaptations,
        gauges: { social: Math.round(social), sensory: Math.round(sensory), cognitive: Math.round(cognitive) },
      } : i);
    } else {
      const exp: Experience = {
        id: uid(),
        date: new Date().toISOString(),
        type,
        title: title.trim(),
        place: place.trim(),
        context: context.trim(),
        feeling: feeling.trim(),
        emotions,
        adaptations,
        gauges: { social: Math.round(social), sensory: Math.round(sensory), cognitive: Math.round(cognitive) },
      };
      updated = [exp, ...items];
    }
    setItems(updated);
    await saveJSON(KEYS.EXPERIENCES, updated);
    setShowCreate(false);
  };

  const del = (id: string) => {
    Alert.alert('Supprimer ?', '', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui', style: 'destructive', onPress: async () => {
          const updated = items.filter((i) => i.id !== id);
          setItems(updated);
          await saveJSON(KEYS.EXPERIENCES, updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="exp-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Expériences</Text>
        <TouchableOpacity onPress={openCreate} testID="exp-add">
          <Plus color={colors.primary} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Notez ce qui régule et ce qui dérègle. Avec le temps, des patterns émergent.
        </Text>

        <View style={styles.filterRow}>
          <Chip label="Toutes" active={filter === 'all'} onPress={() => setFilter('all')} testID="exp-filter-all" />
          <Chip label="Régulantes" active={filter === 'regulante'} onPress={() => setFilter('regulante')} testID="exp-filter-reg" color={colors.regulation} />
          <Chip label="Dérégulantes" active={filter === 'deregulante'} onPress={() => setFilter('deregulante')} testID="exp-filter-dereg" color={colors.meltdown} />
        </View>

        {patterns && (patterns.topReg || patterns.topDereg || patterns.topEmo) && (
          <View style={styles.patternCard}>
            <Text style={styles.patternLabel}>Patterns détectés</Text>
            {patterns.topReg && (
              <Text style={styles.patternLine}>✿ <Text style={{ color: colors.regulation }}>{patterns.topReg[0]}</Text> vous régule souvent.</Text>
            )}
            {patterns.topDereg && (
              <Text style={styles.patternLine}>⚠ <Text style={{ color: colors.meltdown }}>{patterns.topDereg[0]}</Text> tend à dérégler.</Text>
            )}
            {patterns.topEmo && (
              <Text style={styles.patternLine}>Émotion fréquente en surcharge : <Text style={{ color: colors.primary }}>{patterns.topEmo[0]}</Text></Text>
            )}
          </View>
        )}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune expérience pour l&apos;instant.</Text>
          </View>
        )}

        {filtered.map((it) => (
          <View key={it.id} style={[styles.expCard, { borderColor: (it.type === 'regulante' ? colors.regulation : colors.meltdown) + '40' }]} testID={`exp-${it.id}`}>
            <View style={styles.expHeader}>
              {it.type === 'regulante' ? (
                <Sparkles color={colors.regulation} size={16} strokeWidth={1.5} />
              ) : (
                <AlertTriangle color={colors.meltdown} size={16} strokeWidth={1.5} />
              )}
              <Text style={[styles.expType, { color: it.type === 'regulante' ? colors.regulation : colors.meltdown }]}>
                {it.type === 'regulante' ? 'régulante' : 'dérégulante'}
              </Text>
              <Text style={styles.expDate}>
                {new Date(it.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
              </Text>
              <TouchableOpacity onPress={() => openEdit(it)} testID={`exp-edit-${it.id}`} style={{ padding: 4 }}>
                <Edit3 color={colors.textFaint} size={14} strokeWidth={1.5} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => del(it.id)} testID={`exp-del-${it.id}`} style={{ padding: 4 }}>
                <Trash2 color={colors.textFaint} size={14} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
            <Text style={styles.expTitle}>{it.title}</Text>
            {(it.place || it.context) && (
              <Text style={styles.expMeta}>
                {it.place}{it.place && it.context ? ' · ' : ''}{it.context}
              </Text>
            )}
            {it.feeling ? <Text style={styles.expFeel}>{it.feeling}</Text> : null}
            <View style={styles.gauges}>
              <Gauge label="Social" v={it.gauges.social} color={colors.batterySocial} />
              <Gauge label="Sensoriel" v={it.gauges.sensory} color={colors.batterySensory} />
              <Gauge label="Cognitif" v={it.gauges.cognitive} color={colors.batteryCognitive} />
            </View>
            {(it.emotions.length > 0 || it.adaptations.length > 0) && (
              <View style={styles.tags}>
                {it.emotions.map((e) => <Text key={'e'+e} style={[styles.tag, { borderColor: colors.primary + '60', color: colors.primary }]}>{e}</Text>)}
                {it.adaptations.map((a) => <Text key={'a'+a} style={[styles.tag, { borderColor: colors.batteryCognitive + '60', color: colors.batteryCognitive }]}>+ {a}</Text>)}
              </View>
            )}
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? "Modifier l'expérience" : "Nouvelle expérience"}</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              <View style={styles.typeRow}>
                <Pressable
                  onPress={() => setType('regulante')}
                  style={[styles.typeBig, type === 'regulante' && { borderColor: colors.regulation, backgroundColor: colors.regulation + '15' }]}
                  testID="exp-type-reg"
                >
                  <Sparkles color={type === 'regulante' ? colors.regulation : colors.textMuted} size={18} strokeWidth={1.5} />
                  <Text style={[styles.typeBigText, type === 'regulante' && { color: colors.regulation }]}>Régulante</Text>
                </Pressable>
                <Pressable
                  onPress={() => setType('deregulante')}
                  style={[styles.typeBig, type === 'deregulante' && { borderColor: colors.meltdown, backgroundColor: colors.meltdown + '15' }]}
                  testID="exp-type-dereg"
                >
                  <AlertTriangle color={type === 'deregulante' ? colors.meltdown : colors.textMuted} size={18} strokeWidth={1.5} />
                  <Text style={[styles.typeBigText, type === 'deregulante' && { color: colors.meltdown }]}>Dérégulante</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Titre</Text>
              <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="ex : marché bondé samedi" placeholderTextColor={colors.textFaint} testID="exp-title" />

              <Text style={styles.label}>Lieu</Text>
              <TextInput style={styles.input} value={place} onChangeText={setPlace} placeholder="ex : supermarché" placeholderTextColor={colors.textFaint} testID="exp-place" />

              <Text style={styles.label}>Contexte</Text>
              <TextInput style={styles.input} value={context} onChangeText={setContext} placeholder="ex : courses du week-end" placeholderTextColor={colors.textFaint} testID="exp-context" />

              <Text style={styles.label}>Ressenti</Text>
              <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} value={feeling} onChangeText={setFeeling} multiline placeholder="ce que vous avez ressenti…" placeholderTextColor={colors.textFaint} testID="exp-feeling" />

              <Text style={styles.label}>Émotions</Text>
              <View style={styles.tagPickRow}>
                {EMOTIONS.map((e) => (
                  <Pressable key={e} onPress={() => toggle(emotions, setEmotions, e)}
                    style={[styles.tagPick, emotions.includes(e) && styles.tagPickActive]}
                    testID={`exp-emo-${e}`}>
                    <Text style={[styles.tagPickText, emotions.includes(e) && { color: colors.primary }]}>{e}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Adaptations utilisées</Text>
              <View style={styles.tagPickRow}>
                {ADAPTATIONS.map((a) => (
                  <Pressable key={a} onPress={() => toggle(adaptations, setAdaptations, a)}
                    style={[styles.tagPick, adaptations.includes(a) && styles.tagPickActive]}
                    testID={`exp-adapt-${a}`}>
                    <Text style={[styles.tagPickText, adaptations.includes(a) && { color: colors.primary }]}>{a}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Jauges</Text>
              <SliderRow label="Social" v={social} setV={setSocial} color={colors.batterySocial} testID="exp-g-social" />
              <SliderRow label="Sensoriel" v={sensory} setV={setSensory} color={colors.batterySensory} testID="exp-g-sensory" />
              <SliderRow label="Cognitif" v={cognitive} setV={setCognitive} color={colors.batteryCognitive} testID="exp-g-cognitive" />

              <TouchableOpacity style={styles.saveBtn} onPress={save} testID="exp-save">
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Chip({ label, active, onPress, testID, color }: { label: string; active: boolean; onPress: () => void; testID: string; color?: string }) {
  const c = color || colors.primary;
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && { borderColor: c, backgroundColor: c + '15' }]} testID={testID}>
      <Text style={[styles.chipText, active && { color: c }]}>{label}</Text>
    </Pressable>
  );
}

function Gauge({ label, v, color }: { label: string; v: number; color: string }) {
  return (
    <View style={styles.gauge}>
      <View style={styles.gaugeTrack}>
        <View style={[styles.gaugeFill, { width: `${Math.max(2, v)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.gaugeLabel}>{label} · {Math.round(v)}</Text>
    </View>
  );
}

function SliderRow({ label, v, setV, color, testID }: { label: string; v: number; setV: (n: number) => void; color: string; testID: string }) {
  return (
    <View style={{ marginVertical: 4 }}>
      <View style={styles.sliderHead}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderVal, { color }]}>{Math.round(v)}</Text>
      </View>
      <Slider
        minimumValue={0}
        maximumValue={100}
        step={1}
        value={v}
        onValueChange={setV}
        minimumTrackTintColor={color}
        maximumTrackTintColor={colors.surfaceElev}
        thumbTintColor={color}
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipText: { ...typography.bodySmall, color: colors.textMuted },

  patternCard: {
    backgroundColor: colors.primarySoft, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.primary + '40',
    padding: spacing.lg, marginBottom: spacing.lg, gap: 4,
  },
  patternLabel: { ...typography.caption, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 4 },
  patternLine: { ...typography.body, color: colors.text, lineHeight: 24 },

  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyText: { ...typography.body, color: colors.textMuted },

  expCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm,
  },
  expHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  expType: { ...typography.caption, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 1, flex: 0 },
  expDate: { ...typography.caption, color: colors.textMuted, flex: 1 },
  expTitle: { ...typography.h3, color: colors.text },
  expMeta: { ...typography.bodySmall, color: colors.textSecondary },
  expFeel: { ...typography.body, color: colors.text, lineHeight: 22, fontStyle: 'italic' },
  gauges: { gap: 6, marginTop: 4 },
  gauge: { gap: 4 },
  gaugeTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceElev, overflow: 'hidden' },
  gaugeFill: { height: '100%', borderRadius: 3 },
  gaugeLabel: { ...typography.caption, color: colors.textMuted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1, fontSize: 12 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: { backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  modalTitle: { ...typography.h2, color: colors.text },
  typeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  typeBig: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  typeBigText: { ...typography.body, color: colors.textMuted, fontWeight: '500' },
  label: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },
  tagPickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagPick: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tagPickActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  tagPickText: { ...typography.caption, color: colors.textMuted },

  sliderHead: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLabel: { ...typography.bodySmall, color: colors.text },
  sliderVal: { ...typography.bodySmall, fontVariant: ['tabular-nums'] },

  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
