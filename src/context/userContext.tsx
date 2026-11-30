import { createContext, useEffect, useRef, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  clearInvalidSession,
  endSession,
  getSession,
  startSession,
  subscribeToSession,
} from '../lib/auth/session';
import { queryKeys } from '../lib/query/queryKeys';

interface AuthContextType {
  session: ReturnType<typeof getSession>;
  isLoggedIn: boolean;
  studentId: string | null;
  startSession: typeof startSession;
  endSession: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const session = useSyncExternalStore(subscribeToSession, getSession);
  const cacheId = session?.cacheId;
  const previousCacheId = useRef(cacheId);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (
      previousCacheId.current !== undefined &&
      previousCacheId.current !== cacheId
    ) {
      queryClient.removeQueries({
        queryKey: queryKeys.session.scope(previousCacheId.current),
      });
    }
    previousCacheId.current = cacheId;
  }, [cacheId, queryClient]);

  useEffect(() => {
    if (!session) {
      clearInvalidSession();
      return;
    }

    let timeout: number;
    const scheduleExpiry = () => {
      const remaining = session.expiresAt - Date.now();
      if (remaining <= 0) {
        endSession(session.accessToken);
      } else {
        timeout = window.setTimeout(
          scheduleExpiry,
          Math.min(remaining, 2_147_483_647),
        );
      }
    };

    scheduleExpiry();
    return () => window.clearTimeout(timeout);
  }, [session]);

  const value = {
    session,
    isLoggedIn: session !== null,
    studentId: session?.studentId ?? null,
    startSession,
    endSession: () => endSession(),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
