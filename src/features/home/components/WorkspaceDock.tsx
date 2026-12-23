import { LayoutGrid, List, PenLine, Sparkles, Tag } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { BoardViewMode } from '@/types/note.types';

interface WorkspaceDockProps {
  currentView: BoardViewMode;
  hasActiveLabel: boolean;
  isAiActive?: boolean;
  onOpenLabels: () => void;
  onSelectView: (view: BoardViewMode) => void;
  onOpenAddNote: () => void;
  onOpenAi: () => void;
}

const DOCK_VIEWS: {
  id: BoardViewMode;
  label: string;
  Icon: typeof LayoutGrid;
}[] = [
  { id: 'masonry', label: 'Gallery', Icon: LayoutGrid },
  { id: 'list', label: 'List', Icon: List },
];

export function WorkspaceDock({
  currentView,
  hasActiveLabel,
  isAiActive = false,
  onOpenLabels,
  onSelectView,
  onOpenAddNote,
  onOpenAi,
}: WorkspaceDockProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
      <View
        style={[
          styles.dock,
          {
            backgroundColor: theme.dockBg,
            borderColor: theme.dockBorder,
          },
        ]}>
        <View style={styles.itemSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open labels"
            onPress={onOpenLabels}
            style={({ pressed }) => [
              styles.dockButton,
              styles.dockButtonCompact,
              {
                backgroundColor: hasActiveLabel ? theme.brandAccent : theme.dockItemBg,
                borderColor: hasActiveLabel
                  ? theme.brandAccent
                  : 'rgba(255, 255, 255, 0.06)',
              },
              pressed && styles.pressed,
            ]}>
            <Tag
              size={18}
              color={hasActiveLabel ? theme.brandAccentForeground : theme.textSecondary}
            />
          </Pressable>
          <View
            style={[
              styles.dot,
              { backgroundColor: hasActiveLabel ? theme.brandAccent : 'transparent' },
            ]}
          />
        </View>

        <View style={styles.itemsRow}>
          {DOCK_VIEWS.map(({ id, label, Icon }) => {
            const isSelected = currentView === id;
            return (
              <View key={id} style={styles.itemSlot}>
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={label}
                  onPress={() => onSelectView(id)}
                  style={({ pressed }) => [
                    styles.dockButton,
                    isSelected ? styles.dockButtonSelected : styles.dockButtonCompact,
                    {
                      backgroundColor: isSelected
                        ? theme.backgroundSelected
                        : theme.dockItemBg,
                      borderColor: isSelected
                        ? 'rgba(255, 255, 255, 0.16)'
                        : 'rgba(255, 255, 255, 0.06)',
                    },
                    pressed && styles.pressed,
                  ]}>
                  <Icon
                    size={18}
                    color={isSelected ? theme.text : theme.textSecondary}
                  />
                  {isSelected ? (
                    <Text style={[styles.selectedLabel, { color: theme.text }]}>
                      {label}
                    </Text>
                  ) : null}
                </Pressable>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: isSelected ? theme.text : 'transparent',
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>

        <View style={[styles.divider, { backgroundColor: theme.dockBorder }]} />

        <View style={styles.itemsRow}>
          <View style={styles.itemSlot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add note"
              onPress={onOpenAddNote}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: theme.brandAccent },
                pressed && styles.pressed,
              ]}>
              <PenLine size={19} color={theme.brandAccentForeground} />
            </Pressable>
            <View style={styles.dot} />
          </View>

          <View style={styles.itemSlot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="AI Assistant"
              onPress={onOpenAi}
              style={({ pressed }) => [
                styles.dockButton,
                styles.dockButtonCompact,
                {
                  backgroundColor: isAiActive
                    ? theme.backgroundSelected
                    : theme.dockItemBg,
                  borderColor: isAiActive
                    ? 'rgba(255, 255, 255, 0.16)'
                    : 'rgba(255, 255, 255, 0.06)',
                },
                pressed && styles.pressed,
              ]}>
              <Sparkles
                size={18}
                color={isAiActive ? theme.brandAccent : theme.textSecondary}
              />
            </Pressable>
            <View
              style={[
                styles.dot,
                { backgroundColor: isAiActive ? theme.brandAccent : 'transparent' },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 5,
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 12,
  },
  itemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemSlot: {
    alignItems: 'center',
    gap: 4,
  },
  dockButton: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dockButtonCompact: {
    width: 44,
  },
  dockButtonSelected: {
    paddingHorizontal: 14,
  },
  selectedLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  divider: {
    width: 1,
    height: 28,
    marginBottom: 8,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
