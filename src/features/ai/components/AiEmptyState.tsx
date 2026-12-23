import { ArrowUpRight, Sparkles } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const STARTER_PROMPTS = [
  'Turn rough meeting notes into structured action items',
  'Create a clean study guide on React Native navigation',
  'Summarize key ideas and takeaways from my thoughts',
] as const;

interface AiEmptyStateProps {
  disabled: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export function AiEmptyState({ disabled, onSelectPrompt }: AiEmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View
          style={[
            styles.orb,
            {
              backgroundColor: 'rgba(187, 220, 18, 0.16)',
              borderColor: 'rgba(187, 220, 18, 0.35)',
            },
          ]}>
          <Sparkles size={26} color={theme.brandAccent} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>
          What should we turn into a note?
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Paste rough thoughts or ask for structured notes and action items.
        </Text>
      </View>

      <View style={styles.promptsSection}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          TRY A PROMPT
        </Text>
        {STARTER_PROMPTS.map((prompt) => (
          <Pressable
            key={prompt}
            disabled={disabled}
            onPress={() => onSelectPrompt(prompt)}
            style={({ pressed }) => [
              styles.promptButton,
              {
                backgroundColor: pressed ? theme.backgroundElement : theme.card,
                borderColor: theme.border,
              },
              disabled && styles.disabled,
            ]}>
            <Text style={[styles.promptText, { color: theme.text }]} numberOfLines={2}>
              {prompt}
            </Text>
            <ArrowUpRight size={15} color={theme.textSecondary} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: Spacing.four,
    gap: Spacing.five,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four,
  },
  orb: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: Spacing.three,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  promptsSection: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 4,
  },
  promptButton: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  promptText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
  },
  disabled: {
    opacity: 0.45,
  },
});
