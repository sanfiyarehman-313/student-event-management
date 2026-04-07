// src/services/eventService.js
import { db } from "../firebase";
import {
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  collection,
  doc,
  query,
  orderBy,
  where,
  serverTimestamp,
  increment,
} from "firebase/firestore";

const eventsCol = collection(db, "events");

/* ------------------------------------------------------------------
 * EVENTS
 * -----------------------------------------------------------------*/

export async function createEvent(data) {
  await addDoc(eventsCol, {
    ...data,
    capacity: Number(data.capacity) || 0,
    registeredCount: 0,

    // ✅ Ensure coordinator field always exists (even if empty)
    coordinator: {
      name: data?.coordinator?.name || "",
      email: data?.coordinator?.email || "",
      phone: data?.coordinator?.phone || "",
      role: data?.coordinator?.role || "",
    },

    createdAt: serverTimestamp(),
  });
}

export async function getEvents() {
  const q = query(eventsCol, orderBy("date", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getEventsByOrganizer(email) {
  if (!email) return [];
  const q = query(eventsCol, where("organizerEmail", "==", email));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getEventsByParticipant(email) {
  if (!email) return [];

  const allEventsSnap = await getDocs(eventsCol);
  const result = [];

  await Promise.all(
    allEventsSnap.docs.map(async (evDoc) => {
      const eventRef = doc(db, "events", evDoc.id);
      const regCol = collection(eventRef, "registrations");

      const q = query(regCol, where("email", "==", email));
      const regSnap = await getDocs(q);

      if (!regSnap.empty) {
        result.push({ id: evDoc.id, ...evDoc.data() });
      }
    })
  );

  return result;
}

export async function getEventById(eventId) {
  if (!eventId) return null;

  const ref = doc(db, "events", eventId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  return { id: snap.id, ...snap.data() };
}

/* ------------------------------------------------------------------
 * REGISTRATIONS
 * -----------------------------------------------------------------*/

export async function registerForEvent(eventId, data) {
  if (!eventId) throw new Error("Missing eventId");

  const eventRef = doc(db, "events", eventId);
  const regCol = collection(eventRef, "registrations");

  const regDocRef = await addDoc(regCol, {
    name: data.name,
    email: data.email,
    phone: data.phone,
    college: data.college,
    department: data.department,
    uid: data.uid || null,
    checkedIn: false,
    createdAt: serverTimestamp(),
  });

  await updateDoc(eventRef, {
    registeredCount: increment(1),
  });

  return regDocRef.id;
}

export async function getEventRegistrations(eventId) {
  if (!eventId) return [];

  const eventRef = doc(db, "events", eventId);
  const regCol = collection(eventRef, "registrations");

  const q = query(regCol, orderBy("createdAt", "asc"));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}

export async function getUserRegistrationForEvent(eventId, email) {
  if (!eventId || !email) return null;

  const eventRef = doc(db, "events", eventId);
  const regCol = collection(eventRef, "registrations");

  const q = query(regCol, where("email", "==", email));
  const snap = await getDocs(q);

  if (snap.empty) return null;

  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}

export async function getRegistrationById(eventId, registrationId) {
  if (!eventId || !registrationId) return null;

  const regRef = doc(db, "events", eventId, "registrations", registrationId);
  const snap = await getDoc(regRef);
  if (!snap.exists()) return null;

  return { id: snap.id, ...snap.data() };
}

export async function markRegistrationCheckedIn(eventId, registrationId) {
  if (!eventId || !registrationId) throw new Error("Missing IDs");

  const regRef = doc(db, "events", eventId, "registrations", registrationId);
  await updateDoc(regRef, {
    checkedIn: true,
    checkedInAt: serverTimestamp(),
  });
}
