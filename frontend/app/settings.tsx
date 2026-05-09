import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Check, Sparkles, ChevronRight } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../src/theme';
import { Lang, getLang, setLang, useT } from '../src/i18n';
import { usePlan, PRICE_LABEL } from '../src/plan';

const LANGS: { code: Lang; flag: string; key: 'settings_lang_fr' | 'settings_lang_en' | 'settings_lang_de' }[] = [
  { code: 'fr', flag: '🇫🇷', key: 'settings_lang_fr' },
  { code: 'en', flag: '🇬🇧', key: 'settings_lang_en' },
  { code: 'de', flag: '🇩🇪', key: 'settings_lang_de' },
];

export default function Settings() {
  const router = useRouter();
  const t = useT();
  const [lang, setL] = useState<Lang>(getLang());
  const { isPlus } = usePlan();

  useEffect(() => { setL(getLang()); }, []);

  const choose = async (l: Lang) => {
    await setLang(l);
    setL(l);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} testID="settings-close">
          <X color={colors.textMuted} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('settings_title')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Subscription card */}
        <Text style={styles.label}>{t('sub_title')}</Text>
        <Pressable
          onPress={() => router.push('/paywall')}
          style={[styles.subCard, isPlus && styles.subCardPlus]}
          testID="settings-subscription"
        >
          <View style={[styles.subIcon, isPlus && { backgroundColor: colors.primary }]}>
            <Sparkles color={isPlus ? '#1E1B4B' : colors.primary} size={20} strokeWidth={1.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.subName}>{isPlus ? t('sub_plus') : t('sub_free')}</Text>
            <Text style={styles.subDesc} numberOfLines={2}>
              {isPlus ? t('sub_plus_desc') : `${t('sub_free_desc')} · ${PRICE_LABEL}`}
            </Text>
          </View>
          <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
        </Pressable>

        <Text style={styles.label}>{t('settings_lang')}</Text>
        <View style={styles.langList}>
          {LANGS.map((l) => {
            const active = lang === l.code;
            return (
              <Pressable
                key={l.code}
                onPress={() => choose(l.code)}
                style={[styles.row, active && styles.rowActive]}
                testID={`settings-lang-${l.code}`}
              >
                <Text style={styles.flag}>{l.flag}</Text>
                <Text style={[styles.rowText, active && { color: colors.primary }]}>{t(l.key)}</Text>
                {active && <Check color={colors.primary} size={18} strokeWidth={2} />}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.about}>{t('settings_about')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
  },
  title: { ...typography.h3, color: colors.text },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  label: {
    ...typography.caption, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: spacing.md, marginTop: spacing.lg,
  },
  subCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, marginBottom: spacing.lg,
  },
  subCardPlus: { borderColor: colors.primary + '60', backgroundColor: colors.primarySoft },
  subIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center', alignItems: 'center',
  },
  subName: { ...typography.body, color: colors.text, fontWeight: '500' },
  subDesc: { ...typography.caption, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  langList: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingHorizontal: spacing.lg, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rowActive: { backgroundColor: colors.primarySoft },
  flag: { fontSize: 24 },
  rowText: { ...typography.body, color: colors.text, flex: 1 },
  about: {
    ...typography.caption, color: colors.textFaint,
    textAlign: 'center', marginTop: spacing.xl, lineHeight: 20,
  },
});
