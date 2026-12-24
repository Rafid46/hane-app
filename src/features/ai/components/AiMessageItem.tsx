import { FileText } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { AiNotePreviewCard } from '@/features/ai/components/AiNotePreviewCard';
import { useTheme } from '@/hooks/use-theme';
import type { AiChatMessage, AiGeneratedNoteDraft } from '@/types/ai.types';

interface AiMessageItemProps {
  message: AiChatMessage;
  isAtLimit: boolean;
  savingMessageId: string | null;
  onOpenNote: (noteId: string) => void;
  onSaveDraft: (messageId: string, draft: AiGeneratedNoteDraft) => void;
}

export function AiMessageItem({
  message,
  isAtLimit,
  savingMessageId,
  onOpenNote,
  onSaveDraft,
}: AiMessageItemProps) {
  const theme = useTheme();

  if (message.role === 'user') {
    return (
      <View style={styles.userRow}>
        <View style={[styles.userBubble, { backgroundColor: theme.backgroundElement }]}>
          {message.fileName ? (
            <View
              style={[
                styles.fileBadge,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}>
              <FileText size={11} color={theme.textSecondary} />
              <Text
                style={[styles.fileBadgeText, { color: theme.textSecondary }]}
                numberOfLines={1}>
                {message.fileName}
              </Text>
            </View>
          ) : null}
          <Text style={[styles.userText, { color: theme.text }]}>{message.text}</Text>
        </View>
      </View>
    );
  }

  if (message.error && !message.note) {
    return (
      <View
        style={[
          styles.errorBubble,
          {
            borderColor: 'rgba(239, 68, 68, 0.35)',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
          },
        ]}>
        <Text style={[styles.errorText, { color: theme.destructive }]}>{message.error}</Text>
      </View>
    );
  }

  if (message.note) {
    return (
      <AiNotePreviewCard
        message={message}
        isAtLimit={isAtLimit}
        isSavingThis={savingMessageId === message.id}
        isAnySaving={savingMessageId !== null}
        onOpenNote={onOpenNote}
        onSaveDraft={onSaveDraft}
      />
    );
  }

  return (
    <View
      style={[
        styles.infoBubble,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}>
      <Text style={[styles.infoText, { color: theme.textSecondary }]}>{message.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    maxWidth: '85%',
    borderRadius: 18,
    borderTopRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
  },
  fileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: 200,
  },
  fileBadgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  userText: {
    fontSize: 13,
    lineHeight: 19,
  },
  errorBubble: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: {
    fontSize: 12,
    lineHeight: 18,
  },
  infoBubble: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
  },
});
