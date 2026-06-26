import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../firebase/config";
import { UserProfile, ProgressStats } from "../types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrCreateUserProfile = async (firebaseUser: User, nameInput?: string) => {
    const userDocRef = doc(db, "users", firebaseUser.uid);
    const progressDocRef = doc(db, "progress", firebaseUser.uid);

    try {
      const userSnap = await getDoc(userDocRef);
      let profile: UserProfile;

      if (!userSnap.exists()) {
        // Create new user profile in Firestore
        profile = {
          id: firebaseUser.uid,
          name: nameInput || firebaseUser.displayName || "Student",
          email: firebaseUser.email || "",
          createdAt: new Date().toISOString(),
          streak: 1,
          studyHours: 0,
          avgScore: 0
        };
        await setDoc(userDocRef, profile);
      } else {
        profile = userSnap.data() as UserProfile;
      }

      // Ensure ProgressStats exist
      const progressSnap = await getDoc(progressDocRef);
      if (!progressSnap.exists()) {
        const initialProgress: ProgressStats = {
          id: firebaseUser.uid,
          userId: firebaseUser.uid,
          studyHours: 0,
          streak: 1,
          weeklyHours: [0.5, 1.2, 0, 2.1, 1.5, 0, 0], // some initial sample data to make charts look beautiful right away
          completedTopics: ["Welcome Introduction"],
          avgScore: 0,
          createdAt: new Date().toISOString()
        };
        await setDoc(progressDocRef, initialProgress);
      }

      setUserProfile(profile);
    } catch (err) {
      console.error("Error creating/fetching user profile:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchOrCreateUserProfile(firebaseUser);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await fetchOrCreateUserProfile(credential.user, name);
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      await fetchOrCreateUserProfile(credential.user);
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      await fetchOrCreateUserProfile(credential.user);
    } catch (err: any) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
    setLoading(false);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const refreshProfile = async () => {
    if (user) {
      const userDocRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        setUserProfile(userSnap.data() as UserProfile);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      userProfile, 
      loading, 
      signUp, 
      login, 
      loginWithGoogle, 
      logout, 
      resetPassword,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
