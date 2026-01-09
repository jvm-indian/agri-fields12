import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { User } from "../types";

export const saveUserProfile = (uid: string, data: User) => setDoc(doc(db, "users", uid), data);

export const getUserProfile = async (uid: string): Promise<User | null> => {
  const d = await getDoc(doc(db, "users", uid));
  return d.exists() ? d.data() as User : null;
};

export const updateUserProfile = (uid: string, updates: Partial<User>) => updateDoc(doc(db, "users", uid), updates);

export const checkBackendConnection = async (): Promise<boolean> => {
  try {
    // Attempt to read a dummy document. 
    // If we can reach Firestore (even if doc doesn't exist), we are connected.
    await getDoc(doc(db, "system", "ping")); 
    return true;
  } catch (error) {
    return false;
  }
};