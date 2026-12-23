import { AlertCircle, ArrowUp, Square } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface AiInputBarProps {
  input: string;
  onChangeInput: (value: string) => void;
  effectiveAutoSave: boolean;
  isAtLimit: boolean;
  isPending: boolean;
  onToggleAutoSave: () => void;
  onSend: () => void;
  onStop: () => void;
}

export function AiInputBar({
  input,
  onChangeInput,
  effectiveAutoSave,
  isAtLimit,
  isPending,
  onToggleAutoSave,
  onSend,
  onStop,
}: AiInputBarProps) {
  const theme = useTheme();
  const canSend = !isAtLimit && Boolean(input.trim());

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: theme.border,
          backgroundColor: theme.background,
        },
      ]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          disabled={isAtLimit}
          onPress={onToggleAutoSave}
          style={[
            styles.autoSavePill,
            {
              borderColor: effectiveAutoSave
                ? 'rgba(187, 220, 18, 0.5)'
                : theme.border,
              backgroundColor: effectiveAutoSave
                ? 'rgba(187, 220, 18, 0.15)'
                : theme.backgroundElement,
            },
            isAtLimit && styles.disabled,
          ]}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: effectiveAutoSave
                  ? theme.brandAccent
                  : theme.textSecondary,
              },
            ]}
          />
          <Text
            style={[
              styles.autoSaveText,
              {
                color: effectiveAutoSave ? theme.text : theme.textSecondary,
              },
            ]}>
            {isAtLimit
              ? 'Max limit reached (5/5)'
              : effectiveAutoSave
                ? 'Auto-save to board'
                : 'Preview before saving'}
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.inputBox,
          {
            borderColor: isAtLimit ? 'rgba(239, 68, 68, 0.4)' : theme.border,
            backgroundColor: isAtLimit ? 'rgba(239, 68, 68, 0.08)' : theme.card,
          },
        ]}>
        {isAtLimit ? (
          <View style={styles.limitRow}>
            <AlertCircle size={15} color={theme.destructive} />
            <Text style={[styles.limitText, { color: theme.destructive }]}>
              Max limit reached of notes
            </Text>
          </View>
        ) : (
          <TextInput
            value={input}
            onChangeText={onChangeInput}
            placeholder="Describe the note or instructions..."
            placeholderTextColor={theme.textSecondary}
            multiline
            style={[styles.input, { color: theme.text }]}
          />
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPending ? 'Stop generating' : 'Generate note'}
          disabled={!isPending && !canSend}
          onPress={isPending ? onStop : onSend}
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: theme.brandAccent },
            !isPending && !canSend && styles.disabled,
            pressed && styles.pressed,
          ]}>
          {isPending ? (
            <Square size={13} color={theme.brandAccentForeground} fill={theme.brandAccentForeground} />
          ) : (
            <ArrowUp size={17} color={theme.brandAccentForeground} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  autoSavePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  autoSaveText: {
    fontSize: 11,
    fontWeight: '600',
  },
  inputBox: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    maxHeight: 120,
    minHeight: 34,
    paddingVertical: 6,
  },
  limitRow: {
    flex: 1,
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  limitText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
});
