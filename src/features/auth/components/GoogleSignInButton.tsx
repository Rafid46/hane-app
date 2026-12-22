import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { GoogleLogo } from '@/features/auth/components/GoogleLogo';
import { useTheme } from '@/hooks/use-theme';

interface GoogleSignInButtonProps {
  isLoading: boolean;
  disabled: boolean;
  errorMessage: string | null;
  onPress: () => void;
}

export function GoogleSignInButton({
  isLoading,
  disabled,
  errorMessage,
  onPress,
}: GoogleSignInButtonProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          {
            borderColor: theme.border,
            backgroundColor: pressed ? theme.backgroundElement : theme.background,
          },
          disabled && styles.disabled,
        ]}>
        {isLoading ? (
          <ActivityIndicator size="small" color={theme.textSecondary} />
        ) : (
          <GoogleLogo size={20} />
        )}
        <Text style={[styles.buttonText, { color: theme.text }]}>
          {isLoading ? 'Connecting...' : 'Continue with Google'}
        </Text>
      </Pressable>

      {errorMessage ? (
        <Text style={[styles.errorText, { color: theme.destructive }]}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: Spacing.five,
    gap: 12,
  },
  button: {
    height: 48,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: Spacing.four,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
