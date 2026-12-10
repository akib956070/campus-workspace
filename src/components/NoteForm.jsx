import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX, validateNote } from "@/lib/validation";

// Used both to add a note and to edit one. The parent supplies the handlers via props.
export default function NoteForm({
  idPrefix = "note",
  initialValues = { title: "", content: "" },
  submitLabel = "Add note",
  resetOnSuccess = false,
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validateNote({ title, content });
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onSubmit({ title, content });
      if (resetOnSuccess) {
        setTitle("");
        setContent("");
      }
    } catch (err) {
      console.error(err);
      setError(
        err?.code === "permission-denied"
          ? "You do not have permission to save this note. Sign in again and retry."
          : "Could not save the note. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-title`}>Title</Label>
        <Input
          id={`${idPrefix}-title`}
          value={title}
          maxLength={NOTE_TITLE_MAX}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Database lab checklist"
          disabled={submitting}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-content`}>Content</Label>
        <Textarea
          id={`${idPrefix}-content`}
          value={content}
          maxLength={NOTE_CONTENT_MAX}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your note here"
          disabled={submitting}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
