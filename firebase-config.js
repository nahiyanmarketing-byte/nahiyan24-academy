// Firebase SDK ইনস্টল করুন: npm install firebase
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword,
         signInWithEmailAndPassword, GoogleAuthProvider,
         signInWithPopup } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc,
         collection, addDoc, query, orderBy,
         getDocs, updateDoc, serverTimestamp } from 'firebase/firestore';

// ⚠️ এখানে আপনার Firebase Config বসান
const firebaseConfig = {
  apiKey: "AIzaSyAH4sUIoIN9UWarpjSGh_Mp1aiiS6mkyVw",
  authDomain: "nahiyan24-academy.firebaseapp.com",
  projectId: "nahiyan24-academy",
  storageBucket: "nahiyan24-academy.firebasestorage.app",
  messagingSenderId: "1078853269518",
  appId: "1:1078853269518:web:4f9b3f270b6891f677245f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ── রেজিস্ট্রেশন ──
export async function registerUser(name, email, password, referCode = '') {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'students', user.uid), {
    name, email,
    points: 0,
    rank: 0,
    courses: [],
    referCode: `ref_${user.uid.slice(0,8)}`,
    referredBy: referCode || null,
    streak: 0,
    isBot: false,
    createdAt: serverTimestamp()
  });
  return user;
}

// ── লগইন ──
export async function loginUser(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

// ── Google লগইন ──
export async function googleLogin() {
  const provider = new GoogleAuthProvider();
  const { user } = await signInWithPopup(auth, provider);
  const snap = await getDoc(doc(db, 'students', user.uid));
  if (!snap.exists()) {
    await setDoc(doc(db, 'students', user.uid), {
      name: user.displayName, email: user.email,
      points: 0, courses: [],
      referCode: `ref_${user.uid.slice(0,8)}`,
      createdAt: serverTimestamp()
    });
  }
  return user;
}

// ── পয়েন্ট আপডেট ──
export async function addPoints(userId, pts) {
  const ref = doc(db, 'students', userId);
  const snap = await getDoc(ref);
  const current = snap.data().points || 0;
  await updateDoc(ref, { points: current + pts });
}