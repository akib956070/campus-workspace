import { Link } from "react-router-dom";
import { Lock, NotebookPen, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Institutional sign-in",
    text: "Only verified @ac.bd email addresses, including subdomains such as iiuc.ac.bd, can enter.",
  },
  {
    icon: NotebookPen,
    title: "Personal notes",
    text: "Add, view, edit and delete your own notes. They are saved to the cloud and follow you across devices.",
  },
  {
    icon: Lock,
    title: "Private by design",
    text: "Security rules ensure each note can only be read or changed by the person who wrote it.",
  },
];

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="space-y-12">
      <section className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          A private notes space for your department
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Campus Workspace lets students sign in with their institutional email and keep personal
          notes in one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {!loading && user ? (
            <Button asChild size="lg">
              <Link to="/dashboard">Open your dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/register">Create an account</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">
          Features
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title}>
              <CardHeader>
                <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
