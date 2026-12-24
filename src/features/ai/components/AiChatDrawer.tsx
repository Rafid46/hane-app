import axios, { isAxiosError } from 'axios';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react-native';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { AiEmptyState } from '@/features/ai/components/AiEmptyState';
import { AiInputBar } from '@/features/ai/components/AiInputBar';
import { AiMessageItem } from '@/features/ai/components/AiMessageItem';
import { useAiConvert, useSaveAiNote } from '@/features/ai/hooks/useAiConvert';
import { useUpdateNote } from '@/features/notes/hooks/useNotes';
import {
  mapBackendNoteToNoteItem,
  sanitizeAiNote,
} from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import { useAiChat } from '@/providers/AiChatProvider';
import type { AiAttachedFile, AiChatMessage, AiGeneratedNoteDraft } from '@/types/ai.types';
import type { BackendNoteItem, NoteItem } from '@/types/note.types';

const MAX_NOTES_LIMIT = 5;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/*',
  'audio/*',
];

interface AiChatDrawerProps {
  visible: boolean;
  notesCount: number;
  onClose: () => void;
  onNoteCreated: (note: NoteItem) => void;
  onOpenNote: (noteId: string) => void;
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'Could not generate note. Please try again.';
}

export function AiChatDrawer({
  visible,
  notesCount,
  onClose,
  onNoteCreated,
  onOpenNote,
}: AiChatDrawerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { messages, setMessages, input, setInput, autoSave, setAutoSave, clearChat } =
    useAiChat();
  const [attachedFile, setAttachedFile] = useState<AiAttachedFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [savingMessageId, setSavingMessageId] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const aiConvert = useAiConvert();
  const saveAiNote = useSaveAiNote();
  const updateNote = useUpdateNote();

  const isAtLimit = notesCount >= MAX_NOTES_LIMIT;
  const effectiveAutoSave = autoSave && !isAtLimit;

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [visible, messages.length, aiConvert.isPending]);

  const handlePickFile = async () => {
    if (isAtLimit || aiConvert.isPending) return;
    setFileError(null);
    if (Platform.OS !== 'web' && !requireOptionalNativeModule('ExpoDocumentPicker')) {
      setFileError('Rebuild your Android APK to use file upload on mobile.');
      return;
    }
    try {
      const DocumentPicker = await import('expo-document-picker');
      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_MIME_TYPES,
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (typeof asset.size === 'number' && asset.size > MAX_FILE_BYTES) {
        setFileError('File exceeds the 25 MB limit.');
        return;
      }
      setAttachedFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        size: asset.size,
        file: asset.file,
      });
    } catch {
      setFileError('Could not attach file. Please try again.');
    }
  };

  const handleSend = async (promptOverride?: string) => {
    if (isAtLimit) return;
    const textValue = (promptOverride ?? input).trim();
    const currentFile = promptOverride ? null : attachedFile;
    if ((!textValue && !currentFile) || aiConvert.isPending) return;

    const userMessage: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textValue || `Convert attached file: ${currentFile?.name ?? 'file'}`,
      fileName: currentFile?.name,
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!promptOverride) {
      setInput('');
      setAttachedFile(null);
    }
    setFileError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await aiConvert.mutateAsync({
        file: currentFile,
        text: currentFile ? textValue || undefined : textValue,
        command: currentFile
          ? textValue
            ? `${textValue}. Do not add labels, placeholders, or meta-commentary.`
            : 'Convert this file into clear, concise notes without adding labels, placeholders, or meta-commentary.'
          : 'Include only the exact note content requested by the user. Do not add summary filler, placeholders, Command/Action/Notes logs, extra bullet takeaways, or labels. If the user asks to add a short item or phrase to notes, keep only that text without expanding or explaining it.',
        saveToDb: effectiveAutoSave,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      const rawNote = response.note;
      const sanitized = sanitizeAiNote(rawNote);
      const isSavedRecord =
        effectiveAutoSave &&
        'id' in rawNote &&
        typeof rawNote.id === 'string' &&
        rawNote.id.length > 0;

      if (isSavedRecord) {
        const savedId = rawNote.id as string;
        if (sanitized.hadChanges) {
          try {
            await updateNote.mutateAsync({
              id: savedId,
              payload: {
                title: sanitized.title,
                content: sanitized.serializedContent,
                plainText: sanitized.plainText,
                labels: [],
                labelId: null,
              },
            });
          } catch {}
        }
        const cleanedBackendNote: BackendNoteItem = {
          ...(rawNote as BackendNoteItem),
          title: sanitized.title,
          content: sanitized.content,
          plainText: sanitized.plainText,
          labels: [],
          labelId: null,
          category: null,
          label: undefined,
        };
        onNoteCreated(mapBackendNoteToNoteItem(cleanedBackendNote));
      }

      const draft: AiGeneratedNoteDraft = {
        id: 'id' in rawNote ? rawNote.id : undefined,
        title: sanitized.title,
        plainText: sanitized.plainText,
        content: sanitized.content,
        labels: [],
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: isSavedRecord
            ? 'Created and saved your note.'
            : isAtLimit
              ? 'Generated a preview draft (5-note limit reached).'
              : 'Generated a draft preview.',
          createdAt: Date.now(),
          note: draft,
          savedNoteId: isSavedRecord ? draft.id : undefined,
          isSaved: isSavedRecord,
        },
      ]);
    } catch (error) {
      if (controller.signal.aborted || axios.isCancel(error)) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-stop-${Date.now()}`,
            role: 'assistant',
            text: 'Stopped generating note.',
            createdAt: Date.now(),
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'assistant',
          text: 'Unable to create note.',
          error: getErrorMessage(error),
          createdAt: Date.now(),
        },
      ]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    aiConvert.reset();
  };

  const handleSaveDraft = async (messageId: string, draft: AiGeneratedNoteDraft) => {
    if (isAtLimit || savingMessageId !== null) return;
    setSavingMessageId(messageId);
    try {
      const serializedContent =
        typeof draft.content === 'string' ? draft.content : JSON.stringify(draft.content);
      const saved = await saveAiNote.mutateAsync({
        title: draft.title,
        content: serializedContent,
        plainText: draft.plainText,
        labels: [],
        labelId: null,
      });

      onNoteCreated(
        mapBackendNoteToNoteItem({
          ...saved,
          labels: [],
          labelId: null,
          category: null,
          label: undefined,
        })
      );

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? {
                ...msg,
                isSaved: true,
                savedNoteId: saved.id,
                text: 'Saved to your notes.',
              }
            : msg
        )
      );
    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, error: getErrorMessage(error) } : msg
        )
      );
    } finally {
      setSavingMessageId(null);
    }
  };

  const handleOpenGeneratedNote = (noteId: string) => {
    onClose();
    onOpenNote(noteId);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View
        style={[
          styles.screen,
          {
            backgroundColor: theme.background,
            paddingTop: insets.top,
            paddingBottom:
              Platform.OS === 'android'
                ? keyboardHeight > 0
                  ? keyboardHeight
                  : insets.bottom
                : insets.bottom,
          },
        ]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View style={styles.headerLeft}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to notes"
                onPress={onClose}
                style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
                <ArrowLeft size={17} color={theme.text} />
              </Pressable>

              <View
                style={[
                  styles.sparkleBadge,
                  { backgroundColor: 'rgba(187, 220, 18, 0.2)' },
                ]}>
                <Sparkles size={16} color={theme.brandAccent} />
              </View>

              <View>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                  AI Note Assistant
                </Text>
                <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                  Turn prompts into structured notes
                </Text>
              </View>
            </View>

            {messages.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="New chat"
                onPress={clearChat}
                style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
                <RotateCcw size={15} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={[
              styles.messagesContent,
              messages.length === 0 && styles.emptyContent,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {messages.length === 0 ? (
              <AiEmptyState
                disabled={isAtLimit || aiConvert.isPending}
                onSelectPrompt={(prompt) => {
                  void handleSend(prompt);
                }}
              />
            ) : (
              <View style={styles.messagesList}>
                {messages.map((message) => (
                  <AiMessageItem
                    key={message.id}
                    message={message}
                    isAtLimit={isAtLimit}
                    savingMessageId={savingMessageId}
                    onOpenNote={handleOpenGeneratedNote}
                    onSaveDraft={(id, draft) => {
                      void handleSaveDraft(id, draft);
                    }}
                  />
                ))}

                {aiConvert.isPending ? (
                  <View
                    style={[
                      styles.thinkingRow,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}>
                    <ActivityIndicator size="small" color={theme.brandAccent} />
                    <Text style={[styles.thinkingText, { color: theme.textSecondary }]}>
                      Structuring your note...
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          </ScrollView>

          <AiInputBar
            input={input}
            onChangeInput={setInput}
            attachedFile={attachedFile}
            fileError={fileError}
            effectiveAutoSave={effectiveAutoSave}
            isAtLimit={isAtLimit}
            isPending={aiConvert.isPending}
            onPickFile={() => {
              void handlePickFile();
            }}
            onRemoveFile={() => {
              setAttachedFile(null);
              setFileError(null);
            }}
            onToggleAutoSave={() => setAutoSave((prev) => !prev)}
            onSend={() => {
              void handleSend();
            }}
            onStop={handleStop}
          />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkleBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  emptyContent: {
    flexGrow: 1,
  },
  messagesList: {
    gap: 14,
  },
  thinkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  thinkingText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
