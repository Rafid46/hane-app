import { useClerk, useUser } from '@clerk/expo';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo } from 'react';

import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { setUnauthorizedHandler } from '@/lib/axios';
import { tokenStorage } from '@/lib/token-storage';
import type { AppUser } from '@/types/user.types';

interface UserContextType {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AppUser | null;
  isSyncing: boolean;
  signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  isLoaded: false,
  isSignedIn: false,
  user: null,
  isSyncing: false,
  signOut: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut: clerkSignOut } = useClerk();
  const { isPending: isSyncing } = useCurrentUser();

  const handleSignOut = useCallback(async () => {
    await tokenStorage.clearAll();
    await clerkSignOut();
  }, [clerkSignOut]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void handleSignOut();
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [handleSignOut]);

  const mappedUser = useMemo<AppUser | null>(() => {
    if (!user) return null;
    return {
      id: user.id,
      imageUrl: user.imageUrl,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      primaryEmailAddress: user.primaryEmailAddress?.emailAddress,
    };
  }, [user]);

  const value = useMemo<UserContextType>(
    () => ({
      isLoaded,
      isSignedIn: Boolean(isLoaded && isSignedIn),
      user: mappedUser,
      isSyncing,
      signOut: handleSignOut,
    }),
    [isLoaded, isSignedIn, mappedUser, isSyncing, handleSignOut]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useAppUser() {
  return useContext(UserContext);
}
