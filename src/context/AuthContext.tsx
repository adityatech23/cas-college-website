import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

interface DbUser {
  id: number;
  uid: string;
  email: string;
  name: string;
  roleName: string;
  isActive: boolean;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: DbUser | null;
  idToken: string | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getFreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbUser | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncWithBackend = useCallback(async (user: User) => {
    try {
      const token = await user.getIdToken();
      setIdToken(token);
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDbUser(data.user);
        setError(null);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || 'Unable to verify administrator session.');
      }
    } catch {
      setError('Failed to verify session with server.');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncWithBackend(user);
      } else {
        setIdToken(null);
        setDbUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [syncWithBackend]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      await syncWithBackend(result.user);
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed.');
    }
  }, [syncWithBackend]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIdToken(null);
    setDbUser(null);
  }, []);

  const getFreshToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    const token = await auth.currentUser.getIdToken();
    setIdToken(token);
    return token;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        idToken,
        loading,
        error,
        signInWithGoogle,
        logout,
        getFreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
