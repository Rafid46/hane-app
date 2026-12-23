import { Check, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { NOTE_PRESET_COLORS, Spacing } from '@/constants/theme';
import { getCardTextColors } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { Label, NoteItem } from '@/types/note.types';

interface SaveNoteInput {
  id?: string;
  title: string;
  content: string;
  background?: string;
  labelId?: string | null;
  labels?: string[];
}

interface NoteEditorModalProps {
  visible: boolean;
  note: NoteItem | null;
  defaultLabel: Label | null;
  isSaving: boolean;
  onClose: () => void;
  onCreate: (data: SaveNoteInput) => void;
  onAutoSave: (data: SaveNoteInput & { id: string }) => void;
}

export function NoteEditorModal({
  visible,
  note,
  defaultLabel,
  isSaving,
  onClose,
  onCreate,
  onAutoSave,
}: NoteEditorModalProps) {
  const theme = useTheme();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [background, setBackground] = useState<string | undefined>(undefined);
  const lastSavedRef = useRef<string>('');
  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  const isEditing = Boolean(note);

  useEffect(() => {
    if (!visible) return;
    const nextTitle = note?.title ?? '';
    const nextContent = note?.content ?? '';
    const nextBackground = note?.color ?? note?.background;
    setTitle(nextTitle);
    setContent(nextContent);
    setBackground(nextBackground);
    lastSavedRef.current = JSON.stringify({
      title: nextTitle,
      content: nextContent,
      background: nextBackground ?? '',
    });
  }, [visible, note?.id]);

  useEffect(() => {
    if (!visible || !note) return;
    const snapshot = JSON.stringify({
      title,
      content,
      background: background ?? '',
    });
    if (snapshot === lastSavedRef.current) return;

    const timer = setTimeout(() => {
      lastSavedRef.current = snapshot;
      onAutoSaveRef.current({
        id: note.id,
        title: title.trim() || 'Untitled',
        content: content.trim(),
        background,
        labelId: note.labelId,
        labels: note.labels,
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [visible, note, title, content, background]);

  const handleClose = () => {
    if (note) {
      const snapshot = JSON.stringify({
        title,
        content,
        background: background ?? '',
      });
      if (snapshot !== lastSavedRef.current) {
        lastSavedRef.current = snapshot;
        onAutoSaveRef.current({
          id: note.id,
          title: title.trim() || 'Untitled',
          content: content.trim(),
          background,
          labelId: note.labelId,
          labels: note.labels,
        });
      }
    }
    onClose();
  };

  const colors = getCardTextColors(background, theme.text, theme.textSecondary);
  const canCreate = Boolean(title.trim() || content.trim()) && !isSaving;

  const handleCreate = () => {
    if (!canCreate) return;
    onCreate({
      title: title.trim() || 'Untitled',
      content: content.trim(),
      background,
      labelId: defaultLabel?.id ?? null,
      labels: defaultLabel ? [defaultLabel.name] : [],
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: background || theme.card,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close editor"
              onPress={handleClose}
              style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
              <X size={18} color={colors.title} />
            </Pressable>

            {isEditing ? (
              <Text style={[styles.syncStatus, { color: colors.body }]}>
                {isSaving ? 'Saving...' : 'Saved'}
              </Text>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add note"
                disabled={!canCreate}
                onPress={handleCreate}
                style={[
                  styles.saveButton,
                  { backgroundColor: theme.brandAccent },
                  !canCreate && styles.disabled,
                ]}>
                {isSaving ? (
                  <ActivityIndicator size="small" color={theme.brandAccentForeground} />
                ) : (
                  <Text style={[styles.saveText, { color: theme.brandAccentForeground }]}>
                    Add Note
                  </Text>
                )}
              </Pressable>
            )}
          </View>

          <ScrollView style={styles.editorBody} keyboardShouldPersistTaps="handled">
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Note title..."
              placeholderTextColor={colors.body}
              style={[styles.titleInput, { color: colors.title }]}
            />
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Take a note..."
              placeholderTextColor={colors.body}
              multiline
              textAlignVertical="top"
              style={[styles.contentInput, { color: colors.title }]}
            />
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.swatchRow}
            style={[styles.swatchBar, { borderTopColor: colors.border }]}>
            <Pressable
              onPress={() => setBackground(undefined)}
              style={[
                styles.swatch,
                {
                  backgroundColor: theme.card,
                  borderColor: !background ? theme.brandAccent : colors.border,
                },
              ]}>
              {!background ? <Check size={13} color={theme.brandAccent} /> : null}
            </Pressable>
            {NOTE_PRESET_COLORS.map((color) => {
              const selected = background?.toLowerCase() === color.toLowerCase();
              return (
                <Pressable
                  key={color}
                  onPress={() => setBackground(color)}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: color,
                      borderColor: selected ? theme.brandAccent : colors.border,
                    },
                  ]}>
                  {selected ? <Check size={13} color="#09090B" /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '82%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  saveButton: {
    height: 36,
    borderRadius: 9999,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 13,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.45,
  },
  editorBody: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  titleInput: {
    fontSize: 20,
    fontWeight: '700',
    paddingVertical: 8,
  },
  contentInput: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 220,
    paddingVertical: 8,
  },
  swatchBar: {
    maxHeight: 54,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  swatchRow: {
    paddingHorizontal: Spacing.four,
    gap: 10,
    alignItems: 'center',
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
