import { Image } from 'expo-image';
import { LogOut, User, X } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { AppUser } from '@/types/user.types';

interface ProfileMenuModalProps {
  visible: boolean;
  user: AppUser | null;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

export function ProfileMenuModal({ visible, user, onClose, onSignOut }: ProfileMenuModalProps) {
  const theme = useTheme();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handlePressSignOut = async () => {
    if (isSigningOut) return;
    try {
      setIsSigningOut(true);
      await onSignOut();
      onClose();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
          onPress={(event) => event.stopPropagation()}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Account</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close profile menu"
              onPress={onClose}
              style={[styles.closeButton, { backgroundColor: theme.backgroundElement }]}>
              <X size={16} color={theme.text} />
            </Pressable>
          </View>

          <View style={[styles.userRow, { borderColor: theme.border }]}>
            <View style={[styles.avatarWrapper, { backgroundColor: theme.backgroundElement }]}>
              {user?.imageUrl ? (
                <Image source={{ uri: user.imageUrl }} style={styles.avatarImage} contentFit="cover" />
              ) : (
                <User size={22} color={theme.textSecondary} />
              )}
            </View>

            <View style={styles.userMeta}>
              <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>
                {user?.fullName || user?.firstName || 'Hane User'}
              </Text>
              {user?.primaryEmailAddress ? (
                <Text style={[styles.userEmail, { color: theme.textSecondary }]} numberOfLines={1}>
                  {user.primaryEmailAddress}
                </Text>
              ) : null}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            disabled={isSigningOut}
            onPress={handlePressSignOut}
            style={({ pressed }) => [
              styles.signOutButton,
              {
                borderColor: theme.border,
                backgroundColor: pressed ? theme.backgroundElement : theme.background,
              },
              isSigningOut && styles.disabled,
            ]}>
            {isSigningOut ? (
              <ActivityIndicator size="small" color={theme.destructive} />
            ) : (
              <LogOut size={16} color={theme.destructive} />
            )}
            <Text style={[styles.signOutText, { color: theme.destructive }]}>
              {isSigningOut ? 'Signing out...' : 'Sign out'}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  avatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 44,
    height: 44,
  },
  userMeta: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 12,
  },
  signOutButton: {
    height: 44,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
