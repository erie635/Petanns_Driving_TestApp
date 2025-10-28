import React, { createContext, useState, useEffect, useContext } from 'react';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

const AuthContext = createContext({});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setLoading(false);
      
      if (user) {
        // Store user session
        await AsyncStorage.setItem('userEmail', user.email);
        await AsyncStorage.setItem('lastLoggedInUser', user.email);
        console.log('🔐 User authenticated:', user.email);
      } else {
        // Clear session
        await AsyncStorage.removeItem('userEmail');
        await AsyncStorage.removeItem('lastLoggedInUser');
        console.log('🔐 User logged out');
      }
    });

    return unsubscribe;
  }, []);

  // 🔒 CENTRAL ROUTE PROTECTION
  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';
    const inProtectedGroup = segments[0] === '(tabs)' || segments[0] === 'FlashCard' || segments[0] === 'PaperRevision' || segments[0] === 'Ecitizen';

    if (!user && inProtectedGroup) {
      // 🔐 Redirect unauthenticated users to sign in
      console.log('🛡️ Unauthorized access attempt to protected route:', segments.join('/'));
      router.replace('/auth/signIn');
    } else if (user && inAuthGroup) {
      // 🔐 Redirect authenticated users away from auth pages
      console.log('🛡️ Authenticated user trying to access auth route');
      router.replace('/(tabs)/home');
    }
  }, [user, segments, loading]);

  const signOutUser = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('userEmail');
      await AsyncStorage.removeItem('lastLoggedInUser');
      setUser(null);
      router.replace('/auth/signIn');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const value = {
    user,
    loading,
    signOut: signOutUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}