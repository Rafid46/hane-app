import { Search, Tag, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { AuthButton } from '@/features/auth/components/AuthButton';
import { useTheme } from '@/hooks/use-theme';

interface WorkspaceHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  hasActiveLabel: boolean;
  onOpenLabels: () => void;
}

export function WorkspaceHeader({
  searchQuery,
  onSearchChange,
  hasActiveLabel,
  onOpenLabels,
}: WorkspaceHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open labels sidebar"
        onPress={onOpenLabels}
        style={({ pressed }) => [
          styles.iconButton,
          {
            backgroundColor: hasActiveLabel ? theme.brandAccent : theme.backgroundElement,
            borderColor: hasActiveLabel ? theme.brandAccent : theme.border,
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
          styles.searchBar,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}>
        <Search size={15} color={theme.textSecondary} />
        <TextInput
          value={searchQuery}
          onChangeText={onSearchChange}
          placeholder="Search notes..."
          placeholderTextColor={theme.textSecondary}
          returnKeyType="search"
          style={[styles.searchInput, { color: theme.text }]}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
            onPress={() => onSearchChange('')}>
            <X size={15} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <AuthButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    height: 40,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
  },
  pressed: {
    opacity: 0.8,
  },
});
