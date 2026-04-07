// src/services/authService.js
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// ---------- REGISTER ----------
export async function registerUser({ role, name, email, password }) {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;

    const userData = {
      uid: user.uid,
      name,
      email,
      role, // "organizer" | "participant"
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, "users", user.uid), userData);

    return userData;
  } catch (error) {
    console.error("Registration error:", error);

    const code = error.code || "";

    if (code === "auth/email-already-in-use") {
      throw new Error("Email already registered. Please login instead.");
    }

    if (
      code === "auth/operation-not-allowed" ||
      code === "auth/configuration-not-found"
    ) {
      throw new Error(
        "Email/Password sign-in is not enabled in Firebase Authentication."
      );
    }

    throw new Error(error.message || "Unable to register. Please try again.");
  }
}

// ---------- LOGIN ----------
export async function loginUser({ role, email, password }) {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;

    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error("User profile not found. Please contact admin.");
    }

    const userData = docSnap.data();

    if (userData.role !== role) {
      throw new Error(
        `Account exists but is registered as "${userData.role}". Please switch to the ${userData.role} tab.`
      );
    }

    return userData;
  } catch (error) {
    console.error("Login error:", error);

    const code = error.code || "";

    if (
      code === "auth/user-not-found" ||
      code === "auth/invalid-credential" ||
      code === "auth/wrong-password"
    ) {
      throw new Error("Invalid email or password.");
    }

    if (
      code === "auth/operation-not-allowed" ||
      code === "auth/configuration-not-found"
    ) {
      throw new Error(
        "Email/Password sign-in is not enabled in Firebase Authentication."
      );
    }

    throw new Error(error.message || "Unable to login. Please try again.");
  }
}

// ---------- GOOGLE LOGIN ----------
export async function loginWithGoogle({ role }) {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);

    // existing profile
    if (docSnap.exists()) {
      const userData = docSnap.data();

      if (userData.role !== role) {
        throw new Error(
          `Account exists but is registered as "${userData.role}". Please switch to the ${userData.role} tab.`
        );
      }

      return userData;
    }

    // first time profile create
    const userData = {
      uid: user.uid,
      name: user.displayName || "User",
      email: user.email || "",
      role,
      createdAt: new Date().toISOString(),
      photoURL: user.photoURL || "",
    };

    await setDoc(doc(db, "users", user.uid), userData);

    return userData;
  } catch (error) {
    console.error("Google login error:", error);

    const code = error.code || "";

    if (code === "auth/popup-closed-by-user") {
      throw new Error("Popup closed. Please try again.");
    }

    if (code === "auth/unauthorized-domain") {
      throw new Error(
        "Unauthorized domain. Add localhost to Firebase Authentication → Authorized domains."
      );
    }

    throw new Error(error.message || "Google login failed. Please try again.");
  }
}

// ---------- LOGOUT ----------
export async function logoutUser() {
  await signOut(auth);
}
