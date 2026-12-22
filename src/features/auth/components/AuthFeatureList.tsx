import { FolderOpen, Layers, Sparkles } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FEATURES = [
  { id: 'whiteboard', label: 'Spatial whiteboard', Icon: Layers },
  { id: 'folder', label: 'Local folder board', Icon: FolderOpen },
  { id: 'sync', label: 'Instant sync', Icon: Sparkles },
] as const;

export function AuthFeatureList() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { borderTopColor: theme.border }]}>
      {FEATURES.map(({ id, label, Icon }) => (
        <View key={id} style={styles.item}>
          <Icon size={13} color={theme.textSecondary} />
          <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.three,
    borderTopWidth: 1,
    paddingTop: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
});
