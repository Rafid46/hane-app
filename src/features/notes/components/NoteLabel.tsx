import { StyleSheet, Text, View } from 'react-native';

import { getNoteLabels } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { NoteItem } from '@/types/note.types';

interface NoteLabelProps {
  note: NoteItem;
  variant?: 'badge' | 'inline';
}

export function NoteLabel({ note, variant = 'badge' }: NoteLabelProps) {
  const theme = useTheme();
  const labels = getNoteLabels(note);

  if (labels.length === 0) return null;

  if (variant === 'inline' || labels.length > 2) {
    return (
      <View style={styles.inlineContainer}>
        {labels.map((label) => (
          <View key={label} style={[styles.inlineBadge, { backgroundColor: theme.labelBg }]}>
            <Text style={[styles.inlineText, { color: theme.labelFg }]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View pointerEvents="none" style={styles.ribbonRow}>
      {labels.map((label) => (
        <View key={label} style={[styles.ribbonOuter, { backgroundColor: theme.labelBg }]}>
          <View style={styles.ribbonInner}>
            <Text style={[styles.ribbonText, { color: theme.labelFg }]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ribbonRow: {
    position: 'absolute',
    top: 0,
    right: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    zIndex: 20,
  },
  ribbonOuter: {
    paddingHorizontal: 5,
    paddingTop: 0,
    paddingBottom: 5,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 3,
  },
  ribbonInner: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderStyle: 'dashed',
    borderColor: 'rgba(0, 0, 0, 0.3)',
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  ribbonText: {
    fontSize: 11,
    fontWeight: '600',
    maxWidth: 100,
  },
  inlineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  inlineBadge: {
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    maxWidth: 140,
  },
  inlineText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
