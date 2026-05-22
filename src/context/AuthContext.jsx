import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, firebaseReady } from '../firebase/config.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return undefined;
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const snapshot = await getDoc(doc(db, 'users', firebaseUser.uid));
      setProfile(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
      setLoading(false);
    });
  }, []);

  async function login(email, password) {
    if (!firebaseReady) throw new Error('Firebase environment variables are not configured.');
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const snapshot = await getDoc(doc(db, 'users', credential.user.uid));
    const userProfile = snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;

    if (userProfile?.role !== 'admin') {
      await signOut(auth);
      throw new Error('Access denied. This account is not an admin user.');
    }

    setProfile(userProfile);
    return credential.user;
  }

  function logout() {
    if (!firebaseReady) return Promise.resolve();
    return signOut(auth);
  }

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isAdmin: profile?.role === 'admin',
      login,
      logout,
    }),
    [user, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
