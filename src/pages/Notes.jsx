import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import NoteForm from "@/components/NoteForm";
import NoteItem from "@/components/NoteItem";
import PageHeading from "@/components/PageHeading";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/hooks/useNotes";
import { addNote, deleteNote, updateNote } from "@/services/notesService";

export default function Notes() {
  const { user } = useAuth();
  const { notes, loading, error } = useNotes(user.uid);
  const [feedback, setFeedback] = useState("");

  // Clear the success message after a few seconds.
  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(""), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function handleAdd(values) {
    await addNote(user.uid, values);
    setFeedback("Note added.");
  }

  async function handleUpdate(noteId, values) {
    await updateNote(noteId, values);
    setFeedback("Note updated.");
  }

  async function handleDelete(noteId) {
    await deleteNote(noteId);
    setFeedback("Note deleted.");
  }

  return (
    <>
      <PageHeading title="My Notes" description="Add, edit and remove your personal notes." />

      <div aria-live="polite">
        {feedback && (
          <Alert variant="success" className="mb-6">
            <AlertDescription>{feedback}</AlertDescription>
          </Alert>
        )}
      </div>
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">New note</CardTitle>
            <CardDescription>Only you can see your notes.</CardDescription>
          </CardHeader>
          <CardContent>
            <NoteForm idPrefix="new" resetOnSuccess onSubmit={handleAdd} />
          </CardContent>
        </Card>

        <section aria-labelledby="your-notes-heading" className="space-y-4">
          <h2 id="your-notes-heading" className="text-xl font-semibold">
            Your notes ({loading ? "..." : notes.length})
          </h2>
          {loading ? (
            <p className="text-sm text-muted-foreground" role="status">
              Loading notes...
            </p>
          ) : notes.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No notes yet. Use the form to write your first one.
            </p>
          ) : (
            notes.map((note) => (
              <NoteItem key={note.id} note={note} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))
          )}
        </section>
      </div>
    </>
  );
}
