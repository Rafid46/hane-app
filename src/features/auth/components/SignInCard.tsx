import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { AuthBrandHeader } from '@/features/auth/components/AuthBrandHeader';
import { AuthFeatureList } from '@/features/auth/components/AuthFeatureList';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { useGoogleAuth } from '@/features/auth/hooks/useGoogleAuth';
import { useTheme } from '@/hooks/use-theme';

export function SignInCard() {
  const theme = useTheme();
  const { isLoaded, isLoading, errorMessage, handleGoogleLogin } = useGoogleAuth();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}>
      <AuthBrandHeader />
      <GoogleSignInButton
        isLoading={isLoading}
        disabled={isLoading || !isLoaded}
        errorMessage={errorMessage}
        onPress={handleGoogleLogin}
      />
      <AuthFeatureList />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 440,
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.five,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  },
});
