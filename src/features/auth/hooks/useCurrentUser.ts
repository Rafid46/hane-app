import { useUser } from '@clerk/expo';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useEffect, useRef } from 'react';

import { USERS } from '@/constants/api.constant';
import api from '@/lib/axios';
import { tokenStorage } from '@/lib/token-storage';
import type { AuthTokensResponse, UserData } from '@/types/user.types';

export function useCurrentUser() {
  const { isLoaded, isSignedIn, user } = useUser();
  const attemptedUserId = useRef<string | null>(null);

  const mutation = useMutation<AuthTokensResponse, Error, UserData>({
    mutationFn: async (userData) => {
      try {
        const response = await api.post<AuthTokensResponse>(USERS.login, userData);
        if (response.data.accessToken && response.data.refreshToken) {
          await tokenStorage.saveSession(
            response.data.accessToken,
            response.data.refreshToken,
            userData.data.id
          );
        }
        return response.data;
      } catch (error: unknown) {
        if (isAxiosError(error) && error.response?.status === 404) {
          const createResponse = await api.post<AuthTokensResponse>(USERS.createUser, userData);
          if (createResponse.data.accessToken && createResponse.data.refreshToken) {
            await tokenStorage.saveSession(
              createResponse.data.accessToken,
              createResponse.data.refreshToken,
              userData.data.id
            );
          }
          return createResponse.data;
        }
        throw error;
      }
    },
    retry: 1,
    onError: (error) => {
      console.error('Failed to sync user to backend:', error);
    },
  });

  const { mutate } = mutation;

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      attemptedUserId.current = null;
      void tokenStorage.clearAll();
      return;
    }

    if (!user || attemptedUserId.current === user.id) return;

    let cancelled = false;

    const syncUser = async () => {
      const [savedUserId, accessToken] = await Promise.all([
        tokenStorage.getClerkUserId(),
        tokenStorage.getAccessToken(),
      ]);

      if (cancelled) return;

      if (savedUserId === user.id && accessToken) {
        attemptedUserId.current = user.id;
        return;
      }

      if (savedUserId && savedUserId !== user.id) {
        await tokenStorage.clearAll();
      }

      const email = user.primaryEmailAddress?.emailAddress;
      if (!email || cancelled) return;

      attemptedUserId.current = user.id;

      mutate({
        data: {
          id: user.id,
          email_addresses: [{ email_address: email }],
          first_name: user.firstName ?? undefined,
          last_name: user.lastName ?? undefined,
          image_url: user.imageUrl,
        },
      });
    };

    void syncUser();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, user, mutate]);

  return mutation;
}
