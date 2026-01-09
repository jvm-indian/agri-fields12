import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { saveUserProfile, getUserProfile } from "./userService";
import { User, Language } from "../types";

const formatEmail = (p: string) => p.includes('@') ? p : `${p}@agrifields.app`;

export const registerUser = async (name: string, phone: string, password: string, language: Language): Promise<User> => {
  const email = formatEmail(phone);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user: User = { name, phone, email, role: 'farmer', language, uid: cred.user.uid };
  
  try {
    await saveUserProfile(cred.user.uid, user);
  } catch (e) {
    console.warn("Could not save user profile to Firestore (check rules):", e);
    // Return the user object anyway so they can login even if Firestore write fails
  }
  return user;
};

export const loginUser = async (phone: string, password: string): Promise<User> => {
  const cred = await signInWithEmailAndPassword(auth, formatEmail(phone), password);
  try {
    const profile = await getUserProfile(cred.user.uid);
    return profile || { name: "User", phone, uid: cred.user.uid, role: 'farmer', language: 'en' };
  } catch (e) {
      console.warn("Could not fetch profile, using basic auth info:", e);
      return { name: "User", phone, uid: cred.user.uid, role: 'farmer', language: 'en' };
  }
};

export const logoutUser = () => signOut(auth);

// Robust listener that handles failed profile fetches (e.g. permission issues in demo)
export const subscribeToAuthChanges = (cb: (u: User | null) => void) => {
  return onAuthStateChanged(auth, async (u) => {
    if (u) {
      try {
        const profile = await getUserProfile(u.uid);
        cb(profile || { name: "User", phone: u.email || "", uid: u.uid, role: 'farmer', language: 'en' });
      } catch (e) {
        console.warn("Could not fetch user profile, using mock profile based on Auth.", e);
        // Use real UID but fallback name if Firestore fails
        cb({ name: "User", phone: u.email || "", uid: u.uid, role: 'farmer', language: 'en' });
      }
    } else {
      cb(null);
    }
  });
};