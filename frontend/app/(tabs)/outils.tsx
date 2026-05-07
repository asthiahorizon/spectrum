import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ShieldAlert, Wind, MessageCircleHeart, Activity, ChevronRight, Compass, Sparkles, Calendar as CalendarIcon, Settings,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';
import { useT } from '../../src/i18n';

export default function ToolsScreen() {
  const router = useRouter();
  const t = useT();

  const tools = [
    { icon: <Activity color={colors.primary} size={24} strokeWidth={1.5} />, title: t('tools_checkin'), subtitle: t('tools_checkin_sub'), href: '/checkin', testID: 'tools-checkin', color: colors.primary },
    { icon: <Wind color={colors.batterySensory} size={24} strokeWidth={1.5} />, title: t('tools_audio'), subtitle: t('tools_audio_sub'), href: '/audio-list', testID: 'tools-audio', color: colors.batterySensory },
    { icon: <ShieldAlert color={colors.shutdownAccent} size={24} strokeWidth={1.5} />, title: t('tools_protocol'), subtitle: t('tools_protocol_sub'), href: '/protocols', testID: 'tools-protocols', color: colors.shutdownAccent },
    { icon: <MessageCircleHeart color={colors.batterySocial} size={24} strokeWidth={1.5} />, title: t('tools_silence'), subtitle: t('tools_silence_sub'), href: '/shutdown', testID: 'tools-shutdown', color: colors.batterySocial },
    { icon: <Sparkles color={colors.regulation} size={24} strokeWidth={1.5} />, title: t('tools_exp'), subtitle: t('tools_exp_sub'), href: '/experiences', testID: 'tools-experiences', color: colors.regulation },
    { icon: <CalendarIcon color={colors.recuperation} size={24} strokeWidth={1.5} />, title: t('tools_calendar'), subtitle: t('tools_calendar_sub'), href: '/calendar', testID: 'tools-calendar', color: colors.recuperation },
    { icon: <Compass color={colors.batteryCognitive} size={24} strokeWidth={1.5} />, title: t('tools_profile'), subtitle: t('tools_profile_sub'), href: '/profile', testID: 'tools-profile', color: colors.batteryCognitive },
    { icon: <Settings color={colors.textSecondary} size={24} strokeWidth={1.5} />, title: t('tools_settings'), subtitle: t('tools_settings_sub'), href: '/settings', testID: 'tools-settings', color: colors.textSecondary },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('tab_tools')}</Text>
        <Text style={styles.subtitle}>{t('tools_subtitle')}</Text>

        <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
          {tools.map((tt) => (
            <Pressable key={tt.href} style={styles.card} onPress={() => router.push(tt.href as never)} testID={tt.testID}>
              <View style={[styles.iconWrap, { backgroundColor: tt.color + '15' }]}>{tt.icon}</View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{tt.title}</Text>
                <Text style={styles.cardSub}>{tt.subtitle}</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
            </Pressable>
          ))}
        </View>

        <View style={styles.note}><Text style={styles.noteText}>{t('tools_privacy')}</Text></View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.lg, minHeight: 88,
  },
  iconWrap: { width: 56, height: 56, borderRadius: radius.md, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { ...typography.h3, color: colors.text },
  cardSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  note: {
    marginTop: spacing.xl, backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  noteText: { ...typography.bodySmall, color: colors.textMuted, lineHeight: 22, textAlign: 'center' },
});
