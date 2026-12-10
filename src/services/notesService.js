import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// The one and only Firestore collection used by this app.
const NOTES = "notes";

// The query is filtered by userId, which is what lets the Security Rules
// (resource.data.userId == request.auth.uid) approve a list request.
// Sorting is done on the client so no composite index is needed.
export function subscribeToNotes(uid, onData, onError) {
  const notesQuery = query(collection(db, NOTES), where("userId", "==", uid));
  return onSnapshot(
    notesQuery,
    (snapshot) => {
      const notes = snapshot.docs.map((document) => {
        const data = document.data({ serverTimestamps: "estimate" });
        return {
          id: document.id,
          title: data.title,
          content: data.content,
          userId: data.userId,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
        };
      });
      notes.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      onData(notes);
    },
    onError
  );
}

export function addNote(uid, { title, content }) {
  return addDoc(collection(db, NOTES), {
    title: title.trim(),
    content: content.trim(),
    userId: uid,
    createdAt: serverTimestamp(),
  });
}

// Only title and content change; userId and createdAt are never rewritten.
export function updateNote(noteId, { title, content }) {
  return updateDoc(doc(db, NOTES, noteId), {
    title: title.trim(),
    content: content.trim(),
  });
}

export function deleteNote(noteId) {
  return deleteDoc(doc(db, NOTES, noteId));
}
