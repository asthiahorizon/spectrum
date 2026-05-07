import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { X, Heart, Play, ChevronRight } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { KEYS, loadJSON, saveJSON } from '../src/storage';
import { defaultAudios, AudioTrack } from '../src/seed';

const CATEGORIES = ['tous', 'régulation', 'orientation', 'respiration', 'récupération', 'sommeil'];

export default function AudioList() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [category, setCategory] = useState('tous');

  const load = useCallback(async () => {
    const f = await loadJSON<string[]>(KEYS.AUDIO_FAVORITES, []);
    setFavorites(f);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggleFav = async (id: string) => {
    const updated = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(updated);
    await saveJSON(KEYS.AUDIO_FAVORITES, updated);
  };

  const audios = defaultAudios;
  const filtered = category === 'tous' ? audios : audios.filter((a) => a.category === category);
  const favs = audios.filter((a) => favorites.includes(a.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="audio-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Régulation audio</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>Sons doux pour apaiser le système nerveux.</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.catPill, category === c && styles.catPillActive]}
              testID={`audio-cat-${c}`}
            >
              <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {favs.length > 0 && category === 'tous' && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Favoris</Text>
            {favs.map((a) => (
              <AudioRow key={a.id} audio={a} fav={true} onFav={toggleFav}
                onPlay={() => router.push({ pathname: '/audio-player', params: { id: a.id } })} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{category === 'tous' ? 'Tous les sons' : category}</Text>
          {filtered.map((a) => (
            <AudioRow
              key={a.id}
              audio={a}
              fav={favorites.includes(a.id)}
              onFav={toggleFav}
              onPlay={() => router.push({ pathname: '/audio-player', params: { id: a.id } })}
            />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function AudioRow({
  audio,
  fav,
  onFav,
  onPlay,
}: {
  audio: AudioTrack;
  fav: boolean;
  onFav: (id: string) => void;
  onPlay: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPlay} testID={`audio-row-${audio.id}`}>
      <View style={styles.rowIcon}>
        <Play color={colors.primary} size={18} strokeWidth={1.5} style={{ marginLeft: 2 }} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{audio.name}</Text>
        <Text style={styles.rowMeta}>{audio.type} · {audio.duration}</Text>
      </View>
      <TouchableOpacity onPress={() => onFav(audio.id)} style={styles.heart} testID={`audio-fav-${audio.id}`}>
        <Heart
          color={fav ? colors.shutdownAccent : colors.textFaint}
          fill={fav ? colors.shutdownAccent : 'transparent'}
          size={18}
          strokeWidth={1.5}
        />
      </TouchableOpacity>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  headerTitle: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textMuted, lineHeight: 24, marginBottom: spacing.lg },
  catRow: { gap: 8, paddingRight: spacing.md, marginBottom: spacing.md },
  catPill: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  catPillActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  catText: { ...typography.bodySmall, color: colors.textMuted, textTransform: 'capitalize' },
  catTextActive: { color: colors.primary },
  section: { marginTop: spacing.lg },
  sectionLabel: {
    ...typography.caption, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, marginBottom: spacing.sm, minHeight: 72,
  },
  rowIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center', alignItems: 'center',
  },
  rowTitle: { ...typography.body, color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  heart: { padding: 8 },
});
