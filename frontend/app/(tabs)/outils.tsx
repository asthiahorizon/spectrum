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
  ShieldAlert,
  Wind,
  MessageCircleHeart,
  Activity,
  ChevronRight,
  Compass,
  Sparkles,
  Calendar as CalendarIcon,
} from 'lucide-react-native';
import { colors, radius, spacing, typography } from '../../src/theme';

type ToolItem = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  href: string;
  testID: string;
  color: string;
};

export default function ToolsScreen() {
  const router = useRouter();

  const tools: ToolItem[] = [
    {
      icon: <Activity color={colors.primary} size={24} strokeWidth={1.5} />,
      title: 'Check-in énergétique',
      subtitle: 'Identifier votre état actuel en moins de 30 secondes',
      href: '/checkin',
      testID: 'tools-checkin',
      color: colors.primary,
    },
    {
      icon: <Wind color={colors.batterySensory} size={24} strokeWidth={1.5} />,
      title: 'Régulation',
      subtitle: 'Sons doux pour apaiser le système nerveux',
      href: '/audio-list',
      testID: 'tools-audio',
      color: colors.batterySensory,
    },
    {
      icon: <ShieldAlert color={colors.shutdownAccent} size={24} strokeWidth={1.5} />,
      title: 'Protocoles anti-meltdown',
      subtitle: 'Actions aidantes en cas de surcharge',
      href: '/protocols',
      testID: 'tools-protocols',
      color: colors.shutdownAccent,
    },
    {
      icon: <MessageCircleHeart color={colors.batterySocial} size={24} strokeWidth={1.5} />,
      title: 'Mode silence',
      subtitle: 'Communiquer quand parler est trop',
      href: '/shutdown',
      testID: 'tools-shutdown',
      color: colors.batterySocial,
    },
    {
      icon: <Sparkles color={colors.regulation} size={24} strokeWidth={1.5} />,
      title: 'Expériences',
      subtitle: 'Noter ce qui régule ou dérègle',
      href: '/experiences',
      testID: 'tools-experiences',
      color: colors.regulation,
    },
    {
      icon: <CalendarIcon color={colors.recuperation} size={24} strokeWidth={1.5} />,
      title: 'Calendrier neurocompatible',
      subtitle: 'Agenda basé sur l’énergie',
      href: '/calendar',
      testID: 'tools-calendar',
      color: colors.recuperation,
    },
    {
      icon: <Compass color={colors.batteryCognitive} size={24} strokeWidth={1.5} />,
      title: 'Profil sensoriel',
      subtitle: 'Découvrir vos sensibilités et patterns',
      href: '/profile',
      testID: 'tools-profile',
      color: colors.batteryCognitive,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Outils</Text>
        <Text style={styles.subtitle}>
          Tout ce qui peut aider à se réguler.
        </Text>

        <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
          {tools.map((t) => (
            <Pressable
              key={t.href}
              style={styles.card}
              onPress={() => router.push(t.href as never)}
              testID={t.testID}
            >
              <View style={[styles.iconWrap, { backgroundColor: t.color + '15' }]}>
                {t.icon}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{t.title}</Text>
                <Text style={styles.cardSub}>{t.subtitle}</Text>
              </View>
              <ChevronRight color={colors.textMuted} size={20} strokeWidth={1.5} />
            </Pressable>
          ))}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteText}>
            🤍 Spectrum. Toutes vos données restent sur votre appareil.
          </Text>
        </View>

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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    minHeight: 88,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { ...typography.h3, color: colors.text },
  cardSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  note: {
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteText: { ...typography.bodySmall, color: colors.textMuted, lineHeight: 22, textAlign: 'center' },
});
