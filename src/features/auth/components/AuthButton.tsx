import { Image } from 'expo-image';
import { User } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ProfileMenuModal } from '@/features/auth/components/ProfileMenuModal';
import { useTheme } from '@/hooks/use-theme';
import { useAppUser } from '@/providers/UserProvider';

export function AuthButton() {
  const { isLoaded, isSignedIn, user, signOut } = useAppUser();
  const theme = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!isLoaded) {
    return (
      <View
        style={[
          styles.avatarButton,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}
      />
    );
  }

  if (!isSignedIn) {
    return (
      <View
        accessibilityLabel="User Profile"
        style={[
          styles.avatarButton,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        <User size={18} color={theme.textSecondary} />
      </View>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open account menu"
        onPress={() => setIsModalOpen(true)}
        style={({ pressed }) => [
          styles.avatarButton,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
          pressed && styles.pressed,
        ]}>
        {user?.imageUrl ? (
          <Image source={{ uri: user.imageUrl }} style={styles.avatarImage} contentFit="cover" />
        ) : (
          <User size={18} color={theme.textSecondary} />
        )}
      </Pressable>

      <ProfileMenuModal
        visible={isModalOpen}
        user={user}
        onClose={() => setIsModalOpen(false)}
        onSignOut={signOut}
      />
    </>
  );
}

const styles = StyleSheet.create({
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 40,
    height: 40,
  },
  pressed: {
    opacity: 0.75,
  },
});
