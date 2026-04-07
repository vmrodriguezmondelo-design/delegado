import { auth, db } from './firebase';
import {
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export const signInAnon = async () => {
  const result = await signInAnonymously(auth);
  const user = result.user;

  // Create/update user doc
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: 'anonymous',
      name: 'Delegado Anónimo',
      role: 'user',
      clubId: null,
      createdAt: serverTimestamp(),
    });
  }

  return user;
};

export const signUpWithEmail = async (email, password, name = 'Usuario') => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  const user = result.user;

  // Create user doc
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email,
    name,
    role: 'user',
    clubId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return user;
};

export const signInWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

export const logOut = async () => {
  await signOut(auth);
};

export const authListener = (callback) => {
  return onAuthStateChanged(auth, callback);
};
