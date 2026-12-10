import { Link } from "react-router-dom";
import { CalendarClock, NotebookPen, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PageHeading from "@/components/PageHeading";
import SummaryCard from "@/components/SummaryCard";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/hooks/useNotes";
import { formatDate } from "@/lib/utils";

export default function Dashboard() {
  const { user } = useAuth();
  const { notes, loading, error } = useNotes(user.uid);
  const latest = notes[0];

  return (
    <>
      <PageHeading
        title={`Welcome, ${user.email}`}
        description="Here is a quick overview of your workspace."
      >
        <Button asChild>
          <Link to="/notes">Go to My Notes</Link>
        </Button>
      </PageHeading>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          title="Total notes"
          value={loading ? "..." : notes.length}
          description="Notes saved in your workspace"
          icon={NotebookPen}
        />
        <SummaryCard
          title="Latest note"
          value={loading ? "..." : latest ? formatDate(latest.createdAt) : "None yet"}
          description={latest ? latest.title : "Create your first note"}
          icon={CalendarClock}
        />
        <SummaryCard
          title="Account"
          value="Verified"
          description="Institutional email confirmed"
          icon={ShieldCheck}
        />
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">Recent notes</CardTitle>
          <CardDescription>Your three most recent notes.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground" role="status">
              Loading notes...
            </p>
          ) : notes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              You have no notes yet. <Link className="font-medium text-primary underline-offset-4 hover:underline" to="/notes">Add your first note</Link>.
            </p>
          ) : (
            <ul className="divide-y">
              {notes.slice(0, 3).map((note) => (
                <li key={note.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="break-words font-medium">{note.title}</p>
                  <p className="line-clamp-2 break-words text-sm text-muted-foreground">
                    {note.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
