import { StyleSheet, Text, View } from 'react-native';

import { getNoteLabels } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { NoteItem } from '@/types/note.types';

interface NoteLabelProps {
  note: NoteItem;
}

export function NoteLabel({ note }: NoteLabelProps) {
  const theme = useTheme();
  const labels = getNoteLabels(note);

  if (labels.length === 0) return null;

  return (
    <View style={styles.container}>
      {labels.map((label) => (
        <View key={label} style={[styles.badge, { backgroundColor: theme.labelBg }]}>
          <Text style={[styles.badgeText, { color: theme.labelFg }]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  badge: {
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    maxWidth: 140,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
