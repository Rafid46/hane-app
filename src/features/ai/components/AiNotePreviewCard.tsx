import { BookmarkPlus, Check } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { extractStructuredContent } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { AiChatMessage, AiGeneratedNoteDraft } from '@/types/ai.types';

interface AiNotePreviewCardProps {
  message: AiChatMessage;
  isAtLimit: boolean;
  isSavingThis: boolean;
  isAnySaving: boolean;
  onOpenNote: (noteId: string) => void;
  onSaveDraft: (messageId: string, draft: AiGeneratedNoteDraft) => void;
}

export function AiNotePreviewCard({
  message,
  isAtLimit,
  isSavingThis,
  isAnySaving,
  onOpenNote,
  onSaveDraft,
}: AiNotePreviewCardProps) {
  const theme = useTheme();
  const note = message.note;

  if (!note) return null;

  const structured = extractStructuredContent(note.content);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: message.isSaved
                ? 'rgba(187, 220, 18, 0.2)'
                : theme.backgroundElement,
            },
          ]}>
          {message.isSaved ? <Check size={11} color={theme.brandAccent} /> : null}
          <Text
            style={[
              styles.statusText,
              {
                color: message.isSaved ? theme.brandAccent : theme.textSecondary,
              },
            ]}>
            {message.isSaved ? 'Saved to board' : 'Draft preview'}
          </Text>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>{note.title}</Text>

      {structured?.summary ? (
        <Text style={[styles.summary, { color: theme.textSecondary }]}>
          {structured.summary}
        </Text>
      ) : null}

      {structured?.notes ? (
        <Text style={[styles.bodyText, { color: theme.text }]} numberOfLines={5}>
          {structured.notes}
        </Text>
      ) : note.plainText ? (
        <Text style={[styles.bodyText, { color: theme.text }]} numberOfLines={5}>
          {note.plainText}
        </Text>
      ) : null}

      {Array.isArray(structured?.keyTakeaways) && structured.keyTakeaways.length > 0 ? (
        <View style={[styles.takeaways, { borderTopColor: theme.border }]}>
          {structured.keyTakeaways.slice(0, 4).map((point, index) => (
            <View key={`${message.id}-pt-${index}`} style={styles.bulletRow}>
              <View style={[styles.bulletDot, { backgroundColor: theme.textSecondary }]} />
              <Text style={[styles.bulletText, { color: theme.textSecondary }]}>{point}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {message.error ? (
        <Text style={[styles.errorText, { color: theme.destructive }]}>{message.error}</Text>
      ) : null}

      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        {message.savedNoteId ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onOpenNote(message.savedNoteId!)}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: theme.brandAccent },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.primaryButtonText, { color: theme.brandAccentForeground }]}>
              Open Note
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={isAtLimit || isAnySaving}
            onPress={() => onSaveDraft(message.id, note)}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: theme.brandAccent },
              (isAtLimit || isAnySaving) && styles.disabled,
              pressed && styles.pressed,
            ]}>
            {isSavingThis ? (
              <ActivityIndicator size="small" color={theme.brandAccentForeground} />
            ) : (
              <BookmarkPlus size={14} color={theme.brandAccentForeground} />
            )}
            <Text style={[styles.primaryButtonText, { color: theme.brandAccentForeground }]}>
              Save to Notes
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  summary: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
  },
  bodyText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
  },
  takeaways: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 6,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryButton: {
    height: 36,
    borderRadius: 9999,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.45,
  },
});
