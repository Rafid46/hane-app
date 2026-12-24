import { Image } from 'expo-image';
import { ChevronRight, MoreHorizontal, Paperclip } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { NoteLabel } from '@/features/notes/components/NoteLabel';
import { getCardTextColors, getNoteLabels } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { NoteItem } from '@/types/note.types';

interface NoteCardProps {
  note: NoteItem;
  compact?: boolean;
  onPress: () => void;
  onOpenActions: () => void;
}

export function NoteCard({ note, compact = false, onPress, onOpenActions }: NoteCardProps) {
  const theme = useTheme();
  const colors = getCardTextColors(note.color, theme.text, theme.textSecondary);
  const imageFiles = (note.files || []).filter((file) => file.type.startsWith('image/'));
  const otherFilesCount = (note.files || []).length - imageFiles.length;
  const subNotesCount = note.subNotes?.length ?? 0;
  const labelCount = getNoteLabels(note).length;
  const hasRibbonLabel = labelCount > 0 && labelCount <= 2;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onOpenActions}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: note.color || theme.card,
          borderColor: colors.border,
        },
        pressed && styles.pressed,
      ]}>
      {hasRibbonLabel ? <NoteLabel note={note} variant="badge" /> : null}

      <View style={hasRibbonLabel ? styles.bodyWithRibbon : undefined}>
        {labelCount > 2 ? <NoteLabel note={note} variant="inline" /> : null}

        <Text
          style={[
            styles.title,
            { color: note.textColor || colors.title },
          ]}
          numberOfLines={compact ? 2 : 3}>
          {note.title}
        </Text>

        {note.content ? (
          <Text
            style={[
              styles.content,
              { color: note.textColor || colors.body },
            ]}
            numberOfLines={compact ? 5 : 4}>
            {note.content}
          </Text>
        ) : null}

        {imageFiles.length > 0 ? (
          <View style={styles.imageRow}>
            {imageFiles.slice(0, 2).map((file) => (
              <Image
                key={file.id}
                source={{ uri: file.url }}
                contentFit="cover"
                style={styles.thumbnail}
              />
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.metaRow}>
          {otherFilesCount > 0 ? (
            <View style={styles.metaPill}>
              <Paperclip size={12} color={colors.body} />
              <Text style={[styles.metaText, { color: colors.body }]}>{otherFilesCount}</Text>
            </View>
          ) : null}

          {subNotesCount > 0 ? (
            <View style={styles.metaPill}>
              <ChevronRight size={12} color={colors.body} />
              <Text style={[styles.metaText, { color: colors.body }]}>
                {subNotesCount} {subNotesCount === 1 ? 'subnote' : 'subnotes'}
              </Text>
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Note actions"
          hitSlop={8}
          onPress={(event) => {
            event.stopPropagation();
            onOpenActions();
          }}
          style={({ pressed }) => [
            styles.actionsButton,
            { borderColor: colors.border },
            pressed && styles.pressed,
          ]}>
          <MoreHorizontal size={15} color={colors.title} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  bodyWithRibbon: {
    marginTop: 22,
  },
  pressed: {
    opacity: 0.85,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  content: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
  },
  imageRow: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 6,
  },
  thumbnail: {
    flex: 1,
    height: 76,
    borderRadius: 10,
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  actionsButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
