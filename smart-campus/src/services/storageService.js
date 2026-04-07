// src/services/storageService.js
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase";

export async function uploadEventImage(file) {
  if (!file) return "";

  // create a unique path in the bucket
  const imageRef = ref(storage, `event-images/${Date.now()}-${file.name}`);

  // upload file
  const snapshot = await uploadBytes(imageRef, file);

  // get public URL
  const url = await getDownloadURL(snapshot.ref);
  return url;
}
