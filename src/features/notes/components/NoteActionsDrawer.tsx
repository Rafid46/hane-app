import { Archive, Check, Palette, PenLine, Tag, Trash2, X } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { NOTE_PRESET_COLORS, Spacing } from '@/constants/theme';
import { getNoteLabels } from '@/features/notes/utils/note-content';
import { useTheme } from '@/hooks/use-theme';
import type { Label, NoteItem } from '@/types/note.types';

const SHEET_OFFSET = 520;

interface NoteActionsDrawerProps {
  note: NoteItem | null;
  labels: Label[];
  isUpdating: boolean;
  isArchiving: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onEdit: (note: NoteItem) => void;
  onChangeColor: (note: NoteItem, color?: string) => void;
  onToggleLabel: (note: NoteItem, label: Label) => void;
  onArchive: (note: NoteItem) => void;
  onDelete: (note: NoteItem) => void;
}

export function NoteActionsDrawer({
  note,
  labels,
  isUpdating,
  isArchiving,
  isDeleting,
  onClose,
  onEdit,
  onChangeColor,
  onToggleLabel,
  onArchive,
  onDelete,
}: NoteActionsDrawerProps) {
  const theme = useTheme();
  const [mounted, setMounted] = useState(Boolean(note));
  const [activeNote, setActiveNote] = useState<NoteItem | null>(note);
  const translateY = useRef(new Animated.Value(SHEET_OFFSET)).current;
  const isClosingRef = useRef(false);
  const scrollOffsetRef = useRef(0);

  const animateClose = useCallback(
    (notifyParent = true) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      Animated.timing(translateY, {
        toValue: SHEET_OFFSET,
        duration: 210,
        useNativeDriver: true,
      }).start(({ finished }) => {
        isClosingRef.current = false;
        if (finished) {
          setMounted(false);
          setActiveNote(null);
          if (notifyParent) {
            onClose();
          }
        }
      });
    },
    [onClose, translateY]
  );

  useEffect(() => {
    if (note) {
      isClosingRef.current = false;
      setActiveNote(note);
      if (!mounted) {
        setMounted(true);
        translateY.setValue(SHEET_OFFSET);
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 26,
          stiffness: 260,
          mass: 0.9,
        }).start();
      }
    } else if (mounted) {
      animateClose(false);
    }
  }, [note, mounted, translateY, animateClose]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_evt, gesture) =>
          scrollOffsetRef.current <= 0 &&
          gesture.dy > 4 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          scrollOffsetRef.current <= 0 &&
          gesture.dy > 4 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderGrant: () => {
          translateY.stopAnimation();
        },
        onPanResponderMove: (_evt, gesture) => {
          const nextY = gesture.dy < 0 ? gesture.dy * 0.15 : gesture.dy;
          translateY.setValue(nextY);
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 90 || gesture.vy > 0.5) {
            animateClose(true);
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              damping: 26,
              stiffness: 260,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 26,
            stiffness: 260,
          }).start();
        },
      }),
    [animateClose, translateY]
  );

  const handleBarResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          translateY.stopAnimation();
        },
        onPanResponderMove: (_evt, gesture) => {
          const nextY = gesture.dy < 0 ? gesture.dy * 0.15 : gesture.dy;
          translateY.setValue(nextY);
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 90 || gesture.vy > 0.5) {
            animateClose(true);
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              damping: 26,
              stiffness: 260,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 26,
            stiffness: 260,
          }).start();
        },
      }),
    [animateClose, translateY]
  );

  const displayNote = note ?? activeNote;
  const activeLabels = displayNote ? getNoteLabels(displayNote) : [];

  const confirmAction = (
    title: string,
    message: string,
    confirmText: string,
    destructive: boolean,
    onConfirm: () => void
  ) => {
    if (Platform.OS === 'web') {
      onConfirm();
      return;
    }
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: confirmText,
        style: destructive ? 'destructive' : 'default',
        onPress: onConfirm,
      },
    ]);
  };

  if (!mounted || !displayNote) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={() => animateClose(true)}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={() => animateClose(true)} />

        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.drawer,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              transform: [{ translateY }],
            },
          ]}>
          <View style={styles.dragArea}>
            <View {...handleBarResponder.panHandlers} style={styles.handleTouchArea}>
              <View style={[styles.handle, { backgroundColor: theme.backgroundSelected }]} />
            </View>
            <View style={[styles.header, { borderBottomColor: theme.border }]}>
              <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
                {displayNote.title || 'Note actions'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close note actions"
                onPress={() => animateClose(true)}
                style={[styles.closeButton, { backgroundColor: theme.backgroundElement }]}>
                <X size={16} color={theme.text} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            scrollEventThrottle={16}
            onScroll={(event) => {
              scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
            }}
            showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <View style={styles.sectionLabelRow}>
                <Palette size={14} color={theme.textSecondary} />
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  Note Color
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.swatchRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Default card color"
                  disabled={isUpdating}
                  onPress={() => onChangeColor(displayNote, undefined)}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: theme.card,
                      borderColor: !displayNote.color ? theme.brandAccent : theme.border,
                    },
                  ]}>
                  {!displayNote.color ? <Check size={14} color={theme.brandAccent} /> : null}
                </Pressable>

                {NOTE_PRESET_COLORS.map((color) => {
                  const isSelected = displayNote.color?.toLowerCase() === color.toLowerCase();
                  return (
                    <Pressable
                      key={color}
                      accessibilityRole="button"
                      accessibilityLabel={`Color ${color}`}
                      disabled={isUpdating}
                      onPress={() => onChangeColor(displayNote, color)}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: color,
                          borderColor: isSelected ? theme.brandAccent : theme.border,
                        },
                        isSelected && styles.swatchSelected,
                      ]}>
                      {isSelected ? <Check size={14} color="#09090B" /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {labels.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionLabelRow}>
                  <Tag size={14} color={theme.textSecondary} />
                  <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                    Labels
                  </Text>
                </View>

                <View style={styles.labelsWrap}>
                  {labels.map((label) => {
                    const isChecked = activeLabels.includes(label.name);
                    return (
                      <Pressable
                        key={label.id}
                        disabled={isUpdating}
                        onPress={() => onToggleLabel(displayNote, label)}
                        style={[
                          styles.labelChip,
                          {
                            backgroundColor: isChecked
                              ? theme.brandAccent
                              : theme.backgroundElement,
                            borderColor: isChecked ? theme.brandAccent : theme.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.labelChipText,
                            {
                              color: isChecked
                                ? theme.brandAccentForeground
                                : theme.text,
                            },
                          ]}>
                          {label.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={[styles.actionsList, { borderTopColor: theme.border }]}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  animateClose(true);
                  onEdit(displayNote);
                }}
                style={({ pressed }) => [
                  styles.actionRow,
                  pressed && { backgroundColor: theme.backgroundElement },
                ]}>
                <PenLine size={17} color={theme.text} />
                <Text style={[styles.actionText, { color: theme.text }]}>Edit note</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={isArchiving}
                onPress={() =>
                  confirmAction(
                    'Archive note?',
                    'This note will be moved to Archive.',
                    'Archive',
                    false,
                    () => onArchive(displayNote)
                  )
                }
                style={({ pressed }) => [
                  styles.actionRow,
                  pressed && { backgroundColor: theme.backgroundElement },
                ]}>
                {isArchiving ? (
                  <ActivityIndicator size="small" color={theme.text} />
                ) : (
                  <Archive size={17} color={theme.text} />
                )}
                <Text style={[styles.actionText, { color: theme.text }]}>Archive</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={isDeleting}
                onPress={() =>
                  confirmAction(
                    'Move note to Bin?',
                    'You can restore it later from Bin.',
                    'Move to Bin',
                    true,
                    () => onDelete(displayNote)
                  )
                }
                style={({ pressed }) => [
                  styles.actionRow,
                  pressed && { backgroundColor: theme.backgroundElement },
                ]}>
                {isDeleting ? (
                  <ActivityIndicator size="small" color={theme.destructive} />
                ) : (
                  <Trash2 size={17} color={theme.destructive} />
                )}
                <Text style={[styles.actionText, { color: theme.destructive }]}>
                  Move to Bin
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'transparent',
  },
  drawer: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingBottom: 28,
    maxHeight: '78%',
  },
  dragArea: {
    width: '100%',
  },
  handleTouchArea: {
    width: '100%',
    paddingTop: 12,
    paddingBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    maxHeight: 460,
  },
  bodyContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  section: {
    gap: 10,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  swatchRow: {
    gap: 10,
    paddingVertical: 2,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    transform: [{ scale: 1.08 }],
  },
  labelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  labelChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
  },
  labelChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsList: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
