import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  IdTokenResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserProfile } from '../types';
import { getOrCreateDeviceId } from '../utils/deviceIdentity';
import { isAndroidApp } from '../utils/apiUrl';
import { SkeletonAppShell } from '../components/SkeletonAppShell';

const GUEST_MODE_KEY = 'pinyinpal_guest_mode';
const GUEST_FALLBACK_EMAIL = 'guest@pinyinpal.local';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const isGuestModeEnabled = (): boolean => {
  try {
    return localStorage.getItem(GUEST_MODE_KEY) === 'true';
  } catch {
    return false;
  }
};

const setGuestModeEnabled = (enabled: boolean): void => {
  try {
    if (enabled) {
      localStorage.setItem(GUEST_MODE_KEY, 'true');
    } else {
      localStorage.removeItem(GUEST_MODE_KEY);
    }
  } catch {
  }
};

const buildUserProfile = (uid: string, email?: string | null): UserProfile => ({
  uid,
  email: email || GUEST_FALLBACK_EMAIL,
  notificationsEnabled: true,
  theme: 'light',
  createdAt: Date.now(),
});

const createResilientGuestUser = (id: string): User =>
  ({
    uid: id,
    email: GUEST_FALLBACK_EMAIL,
    displayName: 'Guest Learner',
    emailVerified: true,
    isAnonymous: true,
    metadata: {},
    providerData: [],
    refreshToken: '',
    tenantId: null,
    delete: async () => {},
    getIdToken: async () => '',
    getIdTokenResult: async () => ({}) as IdTokenResult,
    reload: async () => {},
    toJSON: () => ({}),
    phoneNumber: null,
    photoURL: null,
    providerId: 'guest-device',
  }) as unknown as User;

const recordGuestDevice = (deviceId: string, uid: string, isAnonymous: boolean): void => {
  const deviceRef = doc(db, 'guest_devices', deviceId);
  setDoc(
    deviceRef,
    { uid, deviceId, isAnonymous, lastSeen: Date.now() },
    { merge: true }
  ).catch(() => {});
};

const resolveSignedInProfile = async (currentUser: User, dId: string): Promise<UserProfile> => {
  try {
    recordGuestDevice(dId, currentUser.uid, currentUser.isAnonymous);
    const profileRef = doc(db, 'profiles', currentUser.uid);
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      return profileSnap.data() as UserProfile;
    }

    const newProfile = buildUserProfile(currentUser.uid, currentUser.email);
    await setDoc(profileRef, newProfile).catch((e: unknown) =>
      console.warn('Firestore setDoc warn:', e)
    );
    return newProfile;
  } catch (error: unknown) {
    console.error('Error fetching profile:', error);
    return buildUserProfile(currentUser.uid, currentUser.email);
  }
};

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    let unsubscribeAuth: (() => void) | null = null;

    const activateOfflineGuest = (dId: string): void => {
      const guestUid = `guest_${dId}`;
      setUser(createResilientGuestUser(guestUid));
      setProfile(buildUserProfile(guestUid));
    };

    const handleAuthChange = async (
      currentUser: User | null,
      dId: string,
    ): Promise<void> => {
      if (currentUser) {
        setUser(currentUser);
        const resolvedProfile = await resolveSignedInProfile(currentUser, dId);
        if (isMounted) setProfile(resolvedProfile);
        return;
      }

      if (!isGuestModeEnabled()) {
        setUser(null);
        setProfile(null);
        return;
      }

      if (isAndroidApp || !navigator.onLine) {
        activateOfflineGuest(dId);
        return;
      }

      try {
        const anonCred = await signInAnonymously(auth);
        if (!isMounted) return;
        setUser(anonCred.user);
        setProfile(buildUserProfile(anonCred.user.uid));
      } catch (anonErr: unknown) {
        console.warn('Using offline device guest fallback:', anonErr);
        if (isMounted) activateOfflineGuest(dId);
      }
    };

    const initAuth = async (): Promise<void> => {
      try {
        const dId = await getOrCreateDeviceId();
        if (!isMounted) return;

        const unsubscribe = onAuthStateChanged(
          auth,
          async (currentUser) => {
            if (!isMounted) return;
            await handleAuthChange(currentUser, dId);
            if (isMounted) setLoading(false);
          },
          (error: unknown) => {
            console.error('Auth state listener error:', error);
            if (isMounted) setLoading(false);
          }
        );

        if (!isMounted) {
          unsubscribe();
          return;
        }
        unsubscribeAuth = unsubscribe;
      } catch (err: unknown) {
        console.error('Auth init error:', err);
        if (isMounted) setLoading(false);
      }
    };

    void initAuth();

    const timer = setTimeout(() => {
      if (!isMounted) return;
      setLoading((currentLoading) => {
        if (currentLoading) {
          console.warn('Auth check timed out, defaulting to ready state.');
          return false;
        }
        return currentLoading;
      });
    }, 1500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      unsubscribeAuth?.();
    };
  }, []);

  const loginAsGuest = async (): Promise<void> => {
    setLoading(true);
    setGuestModeEnabled(true);
    const dId = await getOrCreateDeviceId();

    if (isAndroidApp || !navigator.onLine) {
      const guestUid = `guest_${dId}`;
      setUser(createResilientGuestUser(guestUid));
      setProfile(buildUserProfile(guestUid));
      setLoading(false);
      return;
    }
    try {
      const cred = await signInAnonymously(auth);
      if (cred.user) {
        setUser(cred.user);
        setProfile(buildUserProfile(cred.user.uid));
        recordGuestDevice(dId, cred.user.uid, true);
        setLoading(false);
        return;
      }
    } catch (e: unknown) {
      console.warn(
        'Firebase signInAnonymously failed or disabled, falling back to resilient device identity:',
        e
      );
    }

    const guestUid = `guest_${dId}`;
    setUser(createResilientGuestUser(guestUid));
    setProfile(buildUserProfile(guestUid));
    setLoading(false);
  };

  const login = async (email: string, pass: string): Promise<void> => {
    setGuestModeEnabled(false);
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = async (email: string, pass: string): Promise<void> => {
    setGuestModeEnabled(false);
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const newProfile = buildUserProfile(userCredential.user.uid, email);
    await setDoc(doc(db, 'profiles', userCredential.user.uid), newProfile).catch((e: unknown) =>
      console.warn('Profile create warn:', e)
    );
    setProfile(newProfile);
  };

  const logout = async (): Promise<void> => {
    setGuestModeEnabled(false);
    try {
      await signOut(auth);
    } catch (e: unknown) {
      console.warn('SignOut error:', e);
    }
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updates: Partial<UserProfile>): Promise<void> => {
    if (!user) return;
    setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    if (isGuestModeEnabled() || user.isAnonymous) return;

    try {
      await setDoc(doc(db, 'profiles', user.uid), updates, { merge: true });
    } catch (e: unknown) {
      console.warn('Profile update error:', e);
    }
  };

  if (loading) {
    return <SkeletonAppShell />;
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, login, signup, loginAsGuest, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};
