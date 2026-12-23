import { Check, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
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

interface NoteEditorModalProps {
  visible: boolean;
  note: NoteItem | null;
  defaultLabel: Label | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    content: string;
    background?: string;
    labelId?: string | null;
    labels?: string[];
  }) => void;
}

export function NoteEditorModal({
  visible,
  note,
  defaultLabel,
  isSaving,
  onClose,
  onSave,
}: NoteEditorModalProps) {
  const theme = useTheme();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [background, setBackground] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!visible) return;
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setBackground(note?.color ?? note?.background);
  }, [visible, note]);

  const colors = getCardTextColors(background, theme.text, theme.textSecondary);
  const canSave = Boolean(title.trim() || content.trim()) && !isSaving;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      id: note?.id,
      title: title.trim() || 'Untitled',
      content: content.trim(),
      background,
      labelId: note ? note.labelId : defaultLabel?.id ?? null,
      labels: note ? note.labels : defaultLabel ? [defaultLabel.name] : [],
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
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
              onPress={onClose}
              style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
              <X size={18} color={colors.title} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save note"
              disabled={!canSave}
              onPress={handleSave}
              style={[
                styles.saveButton,
                { backgroundColor: theme.brandAccent },
                !canSave && styles.disabled,
              ]}>
              {isSaving ? (
                <ActivityIndicator size="small" color={theme.brandAccentForeground} />
              ) : (
                <Text style={[styles.saveText, { color: theme.brandAccentForeground }]}>
                  {note ? 'Save' : 'Add Note'}
                </Text>
              )}
            </Pressable>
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
