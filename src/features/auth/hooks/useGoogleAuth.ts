import { useClerk, useSSO } from '@clerk/expo';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export function useGoogleAuth() {
  const clerk = useClerk();
  const { startSSOFlow } = useSSO();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);

  const handleGoogleLogin = useCallback(async () => {
    if (!clerk.loaded || isLoading) return;

    try {
      setIsLoading(true);
      setErrorMessage(null);

      if (Platform.OS === 'web') {
        if (!clerk.client) return;
        await clerk.client.signIn.authenticateWithRedirect({
          strategy: 'oauth_google',
          redirectUrl: '/sso-callback',
          redirectUrlComplete: '/',
        });
        return;
      }

      const redirectUrl = AuthSession.makeRedirectUri({
        scheme: 'haneapp',
        path: 'sso-callback',
      });

      const { createdSessionId, setActive, authSessionResult, signIn, signUp } =
        await startSSOFlow({
          strategy: 'oauth_google',
          redirectUrl,
          authSessionOptions: { showInRecents: true },
        });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        return;
      }

      if (authSessionResult?.type !== 'cancel') {
        const status =
          signIn?.firstFactorVerification?.status ??
          signUp?.status ??
          authSessionResult?.type ??
          'unknown';
        setErrorMessage(`Sign-in did not complete (${status}). Redirect: ${redirectUrl}`);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to initiate Google sign-in. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [clerk, isLoading, startSSOFlow]);

  return {
    isLoaded: clerk.loaded,
    isLoading,
    errorMessage,
    handleGoogleLogin,
  };
}
