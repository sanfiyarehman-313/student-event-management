// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// Firestore (DATABASE)
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyANB-zrwi8g37CLR7mHAkHFhmEw2hsMijE",
  authDomain: "smart-campus-event.firebaseapp.com",
  projectId: "smart-campus-event",
  // make sure this matches your bucket in Firebase Storage
  storageBucket: "smart-campus-event.appspot.com",
  messagingSenderId: "1031412310874",
  appId: "1:1031412310874:web:94aa5b2bca099cfcd50963",
  measurementId: "G-NX42R0QCGS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Firestore

// ✅ SINGLE definition + export for each
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
// ✅ Google provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});
