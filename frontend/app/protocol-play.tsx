import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { X, Check, ChevronRight } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON } from '../src/storage';
import { Protocol } from '../src/seed';

export default function ProtocolPlay() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [protocol, setProtocol] = useState<Protocol | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const all = await loadJSON<Protocol[]>(KEYS.PROTOCOLS, []);
      const p = all.find((x) => x.id === id);
      if (p) setProtocol(p);
    })();
  }, [id]);

  if (!protocol) {
    return <SafeAreaView style={styles.safe} />;
  }

  const toggle = (id: string) => {
    Haptics.selectionAsync();
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="protocol-play-close">
          <X color={colors.textMuted} size={26} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{protocol.name}</Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={styles.list}>
        {protocol.actions.map((a, i) => {
          const checked = done.has(a.id);
          return (
            <Pressable
              key={a.id}
              style={[styles.action, checked && styles.actionDone]}
              onPress={() => toggle(a.id)}
              testID={`protocol-action-${a.id}`}
            >
              <View style={[styles.actionCheck, checked && styles.actionCheckDone]}>
                {checked ? (
                  <Check color={'#1E1B4B'} size={22} strokeWidth={2} />
                ) : (
                  <Text style={styles.actionNum}>{i + 1}</Text>
                )}
              </View>
              <Text style={[styles.actionText, checked && styles.actionTextDone]}>
                {a.text}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.foot}>Faites au choix. Aucune obligation d&apos;ordre.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDeep },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.h3, color: colors.text },
  list: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    minHeight: 80,
  },
  actionDone: { backgroundColor: colors.primarySoft, borderColor: colors.primary + '60' },
  actionCheck: {
    width: 48, height: 48, borderRadius: 24,
    borderWidth: 1.5, borderColor: colors.borderStrong,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.surfaceElev,
  },
  actionCheckDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  actionNum: { color: colors.textMuted, fontSize: 18, fontWeight: '500' },
  actionText: { ...typography.h3, color: colors.text, flex: 1, lineHeight: 28 },
  actionTextDone: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  footer: { padding: spacing.lg },
  foot: { ...typography.caption, color: colors.textFaint, textAlign: 'center' },
});
