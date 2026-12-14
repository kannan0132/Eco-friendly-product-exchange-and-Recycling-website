import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import {
  getUserProfile,
  saveUserProfile,
  initLocalStore,
  KEYS,
} from '../services/store';
import { SEED_USERS } from '../data/seedData';

const AuthContext = createContext(null);

export const ADMIN_EMAIL = 'admin@ecoloop.org';

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          const profile = await getUserProfile(fbUser.uid);
          const isSingleAdmin = fbUser.email?.toLowerCase() === ADMIN_EMAIL;
          setUser(
            profile
              ? { ...profile, role: isSingleAdmin ? 'admin' : 'user' }
              : {
                  uid: fbUser.uid,
                  email: fbUser.email,
                  name: isSingleAdmin ? 'EcoLoop Admin' : fbUser.email.split('@')[0],
                  role: isSingleAdmin ? 'admin' : 'user',
                  ecoPoints: 50,
                }
          );
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsub();
    } else {
      initLocalStore();
      const saved = localStorage.getItem(KEYS.CURRENT_USER);
      if (saved) {
        setUser(JSON.parse(saved));
      }
      setLoading(false);
    }
  }, []);

  async function register({ name, email, password, location }) {
    if (email.trim().toLowerCase() === ADMIN_EMAIL) {
      throw new Error('This email is reserved for the system administrator.');
    }
    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const profile = {
        uid: cred.user.uid,
        name,
        email,
        role: 'user',
        location: location || '',
        bio: '',
        ecoPoints: 50,
        createdAt: new Date().toISOString(),
      };
      await saveUserProfile(cred.user.uid, profile);
      setUser(profile);
      return profile;
    }

    initLocalStore();
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const passwordHash = await hashPassword(password);
    const newUser = {
      uid: `user-${Date.now()}`,
      name,
      email,
      passwordHash,
      role: 'user',
      location: location || '',
      bio: '',
      ecoPoints: 50,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    const { passwordHash: _ph, ...sessionUser } = newUser;
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function login(email, password) {
    if (isFirebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserProfile(cred.user.uid);
      const isSingleAdmin = cred.user.email?.toLowerCase() === ADMIN_EMAIL;
      const merged = profile
        ? { ...profile, role: isSingleAdmin ? 'admin' : 'user' }
        : {
            uid: cred.user.uid,
            email: cred.user.email,
            name: isSingleAdmin ? 'EcoLoop Admin' : cred.user.email.split('@')[0],
            role: isSingleAdmin ? 'admin' : 'user',
            ecoPoints: 50,
          };
      setUser(merged);
      return merged;
    }

    initLocalStore();
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || JSON.stringify(SEED_USERS));
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      throw new Error('Invalid email or password.');
    }
    if (found.passwordHash) {
      const incomingHash = await hashPassword(password);
      if (found.passwordHash !== incomingHash) {
        throw new Error('Invalid email or password.');
      }
    }
    const isSingleAdmin = found.email.toLowerCase() === ADMIN_EMAIL;
    const { passwordHash: _ph, ...rest } = found;
    const sessionUser = { ...rest, role: isSingleAdmin ? 'admin' : 'user' };
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function quickDemoLogin(email) {
    if (email.toLowerCase() === ADMIN_EMAIL) {
      throw new Error('Admin must sign in with the admin ID and password.');
    }
    initLocalStore();
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || JSON.stringify(SEED_USERS));
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) throw new Error('Demo user not found.');
    const { passwordHash: _ph, ...rest } = found;
    const sessionUser = { ...rest, role: 'user' };
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function logout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
    setUser(null);
  }

  async function updateProfile(updates) {
    if (!user) return null;
    const { role: _ignoreRole, password: _ignorePwd, passwordHash: _ignorePh, ...safeUpdates } = updates;
    const updated = await saveUserProfile(user.uid, safeUpdates);
    const merged = { ...user, ...updated };
    setUser(merged);
    if (!isFirebaseConfigured) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(merged));
    }
    return merged;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        isFirebaseConfigured,
        register,
        login,
        quickDemoLogin,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
