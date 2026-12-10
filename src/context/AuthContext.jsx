import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { INSTITUTIONAL_EMAIL_MESSAGE, isInstitutionalEmail } from "@/lib/validation";

const AuthContext = createContext(null);

function domainError() {
  const error = new Error(INSTITUTIONAL_EMAIL_MESSAGE);
  error.code = "app/invalid-domain";
  return error;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [emailVerified, setEmailVerified] = useState(false);
  // "loading" stays true until Firebase has restored (or ruled out) a saved
  // session, so a refresh never flashes the login page for a valid user.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Defence in depth: never keep a non-institutional account signed in.
      if (firebaseUser && !isInstitutionalEmail(firebaseUser.email)) {
        await signOut(auth); // the listener fires again with null
        return;
      }
      setUser(firebaseUser);
      setEmailVerified(Boolean(firebaseUser?.emailVerified));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const register = useCallback(async (email, password) => {
    const cleanEmail = email.trim();
    if (!isInstitutionalEmail(cleanEmail)) throw domainError();
    const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await sendEmailVerification(credential.user);
    // Sign out so the person must verify, then sign in, before entering the workspace.
    await signOut(auth);
  }, []);

  const login = useCallback(async (email, password) => {
    const cleanEmail = email.trim();
    if (!isInstitutionalEmail(cleanEmail)) throw domainError();
    await signInWithEmailAndPassword(auth, cleanEmail, password);
  }, []);

  const logout = useCallback(() => signOut(auth), []);

  const resendVerification = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  // After the person clicks the link in their inbox, reload the profile and force a
  // fresh ID token so Firestore rules also see email_verified == true.
  const refreshUser = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    await current.getIdToken(true);
    setEmailVerified(current.emailVerified);
    return current.emailVerified;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      emailVerified,
      isAuthorized: Boolean(user) && emailVerified && isInstitutionalEmail(user.email),
      register,
      login,
      logout,
      resendVerification,
      refreshUser,
    }),
    [user, loading, emailVerified, register, login, logout, resendVerification, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
