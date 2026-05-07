import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Plus, Trash2 } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON, uid } from '../src/storage';
import { ShutdownMessage, defaultShutdownMessages } from '../src/seed';

const EMOJIS = ['🌊', '🤐', '🤍', '🌙', '⏳', '🔇', '🌫️', '💤'];

export default function ShutdownScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<ShutdownMessage[]>([]);
  const [showing, setShowing] = useState<{ text: string; emoji: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newText, setNewText] = useState('');
  const [newEmoji, setNewEmoji] = useState(EMOJIS[0]);
  const [customText, setCustomText] = useState('');

  const load = useCallback(async () => {
    const m = await loadJSON<ShutdownMessage[]>(KEYS.SHUTDOWN_MESSAGES, defaultShutdownMessages);
    setMessages(m);
    const c = await loadJSON<string>(KEYS.SHUTDOWN_CUSTOM, '');
    setCustomText(c);
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveCustom = async (t: string) => {
    setCustomText(t);
    await saveJSON(KEYS.SHUTDOWN_CUSTOM, t);
  };

  const addMessage = async () => {
    if (!newText.trim()) return;
    const m: ShutdownMessage = { id: uid(), text: newText.trim(), emoji: newEmoji };
    const updated = [m, ...messages];
    setMessages(updated);
    await saveJSON(KEYS.SHUTDOWN_MESSAGES, updated);
    setShowCreate(false);
    setNewText('');
    setNewEmoji(EMOJIS[0]);
  };

  const deleteMessage = (id: string) => {
    Alert.alert('Supprimer ?', '', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui',
        style: 'destructive',
        onPress: async () => {
          const updated = messages.filter((m) => m.id !== id);
          setMessages(updated);
          await saveJSON(KEYS.SHUTDOWN_MESSAGES, updated);
        },
      },
    ]);
  };

  if (showing) {
    return (
      <View style={styles.bigContainer}>
        <TouchableOpacity
          style={styles.bigClose}
          onPress={() => setShowing(null)}
          testID="shutdown-close-big"
        >
          <X color={colors.textSecondary} size={28} strokeWidth={1.5} />
        </TouchableOpacity>
        <View style={styles.bigContent}>
          {showing.emoji ? <Text style={styles.bigEmoji}>{showing.emoji}</Text> : null}
          <Text style={styles.bigText} testID="shutdown-big-text">{showing.text}</Text>
        </View>
        <Text style={styles.bigHint}>Toucher pour fermer</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="shutdown-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.title}>Mode silence</Text>
        <TouchableOpacity onPress={() => setShowCreate(true)} testID="shutdown-add">
          <Plus color={colors.primary} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>
          Toucher un message pour l&apos;afficher en grand.
        </Text>

        {/* Custom message zone */}
        <View style={styles.customWrap}>
          <Text style={styles.label}>Message personnalisé</Text>
          <TextInput
            style={styles.customInput}
            value={customText}
            onChangeText={saveCustom}
            placeholder="Écrire ce que vous voulez montrer…"
            placeholderTextColor={colors.textFaint}
            multiline
            testID="shutdown-custom-input"
          />
          <TouchableOpacity
            style={[styles.showBtn, !customText.trim() && styles.showBtnDisabled]}
            disabled={!customText.trim()}
            onPress={() => setShowing({ text: customText.trim(), emoji: '' })}
            testID="shutdown-custom-show"
          >
            <Text style={[styles.showBtnText, !customText.trim() && styles.showBtnTextDisabled]}>
              Afficher en grand
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Messages enregistrés</Text>

        {messages.map((m) => (
          <View key={m.id} style={styles.msgWrap}>
            <Pressable
              style={styles.msgCard}
              onPress={() => setShowing({ text: m.text, emoji: m.emoji })}
              testID={`shutdown-msg-${m.id}`}
            >
              <Text style={styles.msgEmoji}>{m.emoji}</Text>
              <Text style={styles.msgText}>{m.text}</Text>
            </Pressable>
            <TouchableOpacity style={styles.msgDel} onPress={() => deleteMessage(m.id)}>
              <Trash2 color={colors.textFaint} size={16} strokeWidth={1.5} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouveau message</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <X color={colors.textMuted} size={22} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Symbole</Text>
            <View style={styles.emoRow}>
              {EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setNewEmoji(e)}
                  style={[styles.emoBtn, newEmoji === e && styles.emoBtnActive]}
                >
                  <Text style={styles.emoText}>{e}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Message</Text>
            <TextInput
              style={styles.input}
              value={newText}
              onChangeText={setNewText}
              placeholder="ex : J'ai besoin d'air"
              placeholderTextColor={colors.textFaint}
              testID="shutdown-input"
            />
            <TouchableOpacity style={styles.saveBtn} onPress={addMessage} testID="shutdown-save">
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.shutdownBg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  title: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },

  customWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, marginBottom: spacing.lg,
  },
  label: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm },
  customInput: {
    backgroundColor: colors.bg, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
    minHeight: 80, textAlignVertical: 'top',
  },
  showBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.md,
  },
  showBtnDisabled: { backgroundColor: colors.surfaceElev },
  showBtnText: { color: '#1E1B4B', fontSize: 15, fontWeight: '500' },
  showBtnTextDisabled: { color: colors.textFaint },

  sectionLabel: {
    ...typography.caption, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: spacing.md,
  },
  msgWrap: { position: 'relative', marginBottom: spacing.md },
  msgCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, flexDirection: 'row', alignItems: 'center',
    gap: spacing.md, minHeight: 80,
  },
  msgEmoji: { fontSize: 32 },
  msgText: { ...typography.h3, color: colors.text, flex: 1 },
  msgDel: { position: 'absolute', top: 12, right: 12, padding: 6 },

  bigContainer: { flex: 1, backgroundColor: colors.shutdownBg, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  bigClose: { position: 'absolute', top: 60, right: 24, padding: 12 },
  bigContent: { alignItems: 'center', gap: spacing.xl },
  bigEmoji: { fontSize: 96 },
  bigText: {
    fontSize: 40, fontWeight: '300', color: colors.text,
    textAlign: 'center', lineHeight: 52, letterSpacing: -0.5,
  },
  bigHint: { position: 'absolute', bottom: 80, color: colors.textFaint, ...typography.caption },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.7)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    padding: spacing.lg, borderWidth: 1, borderColor: colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  modalTitle: { ...typography.h2, color: colors.text },
  emoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emoBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    justifyContent: 'center', alignItems: 'center',
  },
  emoBtnActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  emoText: { fontSize: 26 },
  input: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.text, borderWidth: 1, borderColor: colors.border, fontSize: 16,
  },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { color: '#1E1B4B', fontSize: 16, fontWeight: '500' },
});
