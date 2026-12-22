import { useClerk } from '@clerk/expo';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Platform, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

export default function SSOCallbackScreen() {
  const clerk = useClerk();
  const theme = useTheme();
  const hasHandled = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      WebBrowser.maybeCompleteAuthSession();
      return;
    }

    if (!clerk.loaded || hasHandled.current) return;
    hasHandled.current = true;

    void clerk
      .handleRedirectCallback(
        {
          signInFallbackRedirectUrl: '/',
          signUpFallbackRedirectUrl: '/',
          continueSignUpUrl: '/',
        },
        async () => {
          router.replace('/');
        }
      )
      .catch(() => {
        router.replace('/sign-in');
      });
  }, [clerk]);

  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" color={theme.text} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
