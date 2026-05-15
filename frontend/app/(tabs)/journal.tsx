import { useState, useCallback } from 'react';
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
import { useFocusEffect } from 'expo-router';
import { Plus, X, Trash2, Edit3 } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../../src/storage';
import { JournalEntry } from '../../src/seed';
import { usePlan, FREE_LIMITS } from '../../src/plan';
import { useRouter } from 'expo-router';

const EMOTIONS = ['🌊', '🌧️', '🌤️', '☀️', '🌫️', '⚡', '🌙', '🤍', '🌪️', '🌱'];

const TAGS = [
  { key: 'meltdown', label: 'meltdown', color: colors.meltdown },
  { key: 'shutdown', label: 'shutdown', color: colors.shutdown },
  { key: 'surcharge', label: 'surcharge', color: colors.surcharge },
  { key: 'fatigue', label: 'fatigue', color: colors.fatigue },
  { key: 'regulation', label: 'régulation', color: colors.regulation },
  { key: 'recuperation', label: 'récupération', color: colors.recuperation },
];

export default function JournalScreen() {
  const router = useRouter();
  const { isPlus } = usePlan();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [emotion, setEmotion] = useState(EMOTIONS[0]);
  const [sensations, setSensations] = useState('');
  const [event, setEvent] = useState('');
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const load = useCallback(async () => {
    const e = await loadJSON<JournalEntry[]>(KEYS.JOURNAL, []);
    setEntries(e);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openCreate = () => {
    if (!isPlus && entries.length >= FREE_LIMITS.journalEntries) {
      router.push('/paywall');
      return;
    }
    setEditingId(null);
    setEmotion(EMOTIONS[0]);
    setSensations('');
    setEvent('');
    setNote('');
    setTags([]);
    setShowCreate(true);
  };

  const openEdit = (e: JournalEntry) => {
    setEditingId(e.id);
    setEmotion(e.emotion);
    setSensations(e.sensations);
    setEvent(e.event);
    setNote(e.note);
    setTags(e.tags);
    setShowCreate(true);
  };

  const toggleTag = (key: string) => {
    setTags((prev) => (prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]));
  };

  const save = async () => {
    let updated: JournalEntry[];
    if (editingId) {
      updated = entries.map((e) =>
        e.id === editingId
          ? { ...e, emotion, sensations: sensations.trim(), event: event.trim(), note: note.trim(), tags }
          : e
      );
    } else {
      const entry: JournalEntry = {
        id: uid(),
        date: new Date().toISOString(),
        emotion,
        sensations: sensations.trim(),
        event: event.trim(),
        note: note.trim(),
        tags,
      };
      updated = [entry, ...entries];
    }
    setEntries(updated);
    await saveJSON(KEYS.JOURNAL, updated);
    setShowCreate(false);
    setEditingId(null);
  };

  const deleteEntry = (id: string) => {
    Alert.alert('Supprimer', 'Supprimer cette entrée ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          const updated = entries.filter((e) => e.id !== id);
          setEntries(updated);
          await saveJSON(KEYS.JOURNAL, updated);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Journal</Text>
            <Text style={styles.subtitle}>Noter ce que vous ressentez, sans jugement.</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={openCreate} testID="journal-add">
            <Plus color={colors.primary} size={20} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        {entries.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🤍</Text>
            <Text style={styles.emptyText}>Aucune entrée pour l&apos;instant.</Text>
            <Text style={styles.emptySub}>Touchez « + » pour commencer doucement.</Text>
          </View>
        )}

        {entries.map((e) => (
          <View key={e.id} style={styles.entry} testID={`journal-entry-${e.id}`}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryEmoji}>{e.emotion}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryDate}>
                  {new Date(e.date).toLocaleString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <TouchableOpacity onPress={() => openEdit(e)} testID={`journal-edit-${e.id}`} style={{ padding: 4 }}>
                <Edit3 color={colors.textFaint} size={16} strokeWidth={1.5} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteEntry(e.id)} testID={`journal-delete-${e.id}`} style={{ padding: 4 }}>
                <Trash2 color={colors.textFaint} size={16} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
            {e.sensations.length > 0 && (
              <Text style={styles.entryField}>
                <Text style={styles.entryFieldLabel}>Sensations · </Text>
                {e.sensations}
              </Text>
            )}
            {e.event.length > 0 && (
              <Text style={styles.entryField}>
                <Text style={styles.entryFieldLabel}>Événement · </Text>
                {e.event}
              </Text>
            )}
            {e.note.length > 0 && <Text style={styles.entryNote}>{e.note}</Text>}
            {e.tags.length > 0 && (
              <View style={styles.entryTags}>
                {e.tags.map((tk) => {
                  const t = TAGS.find((x) => x.key === tk);
                  if (!t) return null;
                  return (
                    <View key={tk} style={[styles.tagPill, { backgroundColor: t.color + '25', borderColor: t.color + '60' }]}>
                      <Text style={[styles.tagText, { color: t.color }]}>{t.label}</Text>
                    </View>
                  );
                })}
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
                <Text style={styles.modalTitle}>{editingId ? 'Modifier l\'entrée' : 'Nouvelle entrée'}</Text>
                <TouchableOpacity onPress={() => setShowCreate(false)}>
                  <X color={colors.textMuted} size={22} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Émotion</Text>
              <View style={styles.emotionRow}>
                {EMOTIONS.map((e) => (
                  <Pressable
                    key={e}
                    onPress={() => setEmotion(e)}
                    style={[styles.emoBtn, emotion === e && styles.emoBtnActive]}
                    testID={`journal-emo-${e}`}
                  >
                    <Text style={styles.emoText}>{e}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Sensations corporelles</Text>
              <TextInput
                style={styles.input}
                value={sensations}
                onChangeText={setSensations}
                placeholder="ex : tension dans la poitrine"
                placeholderTextColor={colors.textFaint}
                testID="journal-sensations"
              />

              <Text style={styles.label}>Événement</Text>
              <TextInput
                style={styles.input}
                value={event}
                onChangeText={setEvent}
                placeholder="ex : trop de monde au magasin"
                placeholderTextColor={colors.textFaint}
                testID="journal-event"
              />

              <Text style={styles.label}>Note libre</Text>
              <TextInput
                style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Quelques mots, ce que vous voulez."
                placeholderTextColor={colors.textFaint}
                testID="journal-note"
              />

              <Text style={styles.label}>Tags</Text>
              <View style={styles.tagsRow}>
                {TAGS.map((t) => {
                  const active = tags.includes(t.key);
                  return (
                    <Pressable
                      key={t.key}
                      onPress={() => toggleTag(t.key)}
                      style={[
                        styles.tagPill,
                        { borderColor: active ? t.color : colors.border, backgroundColor: active ? t.color + '25' : 'transparent' },
                      ]}
                      testID={`journal-tag-${t.key}`}
                    >
                      <Text style={[styles.tagText, { color: active ? t.color : colors.textMuted }]}>
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={save} testID="journal-save">
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 36 },
  emptyText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md },
  emptySub: { ...typography.bodySmall, color: colors.textMuted, marginTop: 4 },

  entry: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  entryHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  entryEmoji: { fontSize: 28 },
  entryDate: { ...typography.bodySmall, color: colors.textMuted },
  entryField: { ...typography.bodySmall, color: colors.textSecondary, lineHeight: 22 },
  entryFieldLabel: { color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  entryNote: { ...typography.body, color: colors.text, lineHeight: 24, marginTop: 4 },
  entryTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.xs },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  tagText: { ...typography.caption, fontWeight: '500' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalTitle: { ...typography.h2, color: colors.text },
  label: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emotionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emoBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoBtnActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  emoText: { fontSize: 24 },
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
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
