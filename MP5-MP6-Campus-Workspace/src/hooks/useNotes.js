import { useEffect, useState } from "react";
import { subscribeToNotes } from "@/services/notesService";

export function useNotes(uid) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uid) {
      setNotes([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const unsubscribe = subscribeToNotes(
      uid,
      (nextNotes) => {
        setNotes(nextNotes);
        setError("");
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Could not load your notes. Check your connection and try again.");
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [uid]);

  return { notes, loading, error };
}
