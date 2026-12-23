import { ArrowRight, Sparkles, StickyNote } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Label } from '@/types/note.types';

interface EmptyNotesStateProps {
  selectedLabel: Label | null;
  onGetStarted: () => void;
}

export function EmptyNotesState({ selectedLabel, onGetStarted }: EmptyNotesStateProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: 'rgba(187, 220, 18, 0.14)',
            borderColor: 'rgba(187, 220, 18, 0.35)',
          },
        ]}>
        <Sparkles size={12} color={theme.brandAccent} />
        <Text style={[styles.badgeText, { color: theme.brandAccent }]}>
          {selectedLabel ? selectedLabel.name : 'SPATIAL WORKSPACE'}
        </Text>
      </View>

      <View
        style={[
          styles.heroCard,
          { backgroundColor: theme.brandAccent },
        ]}>
        <StickyNote size={18} color={theme.brandAccentForeground} />
        <View style={styles.heroLines}>
          <View style={[styles.heroLineLong, { backgroundColor: 'rgba(0, 64, 48, 0.45)' }]} />
          <View style={[styles.heroLineShort, { backgroundColor: 'rgba(0, 64, 48, 0.25)' }]} />
        </View>
      </View>

      {selectedLabel ? (
        <Text style={[styles.title, { color: theme.text }]}>
          No notes in &ldquo;{selectedLabel.name}&rdquo; yet
        </Text>
      ) : (
        <View style={styles.headlineWrap}>
          <Text style={[styles.title, { color: theme.text }]}>Capture ideas. </Text>
          <View style={[styles.highlight, { backgroundColor: theme.brandAccent }]}>
            <Text style={[styles.title, { color: theme.brandAccentForeground }]}>
              Shape your space.
            </Text>
          </View>
        </View>
      )}

      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        {selectedLabel
          ? 'Start a note under this label to organize your thoughts.'
          : 'Tap below to capture your first note on the board.'}
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={onGetStarted}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: theme.brandAccent },
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.ctaText, { color: theme.brandAccentForeground }]}>
          Get Started
        </Text>
        <ArrowRight size={16} color={theme.brandAccentForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Spacing.four,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  heroCard: {
    marginVertical: 22,
    width: 112,
    height: 78,
    borderRadius: 16,
    padding: 12,
    justifyContent: 'space-between',
  },
  heroLines: {
    gap: 5,
  },
  heroLineLong: {
    height: 6,
    width: 58,
    borderRadius: 3,
  },
  heroLineShort: {
    height: 6,
    width: 36,
    borderRadius: 3,
  },
  headlineWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  highlight: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  cta: {
    marginTop: 22,
    height: 44,
    borderRadius: 9999,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
