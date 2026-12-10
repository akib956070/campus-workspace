import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function ConfigMissing() {
  return (
    <main className="container py-16">
      <Alert variant="destructive" className="mx-auto max-w-xl">
        <AlertTitle>Firebase is not configured</AlertTitle>
        <AlertDescription>
          <p>
            Copy <code>.env.example</code> to <code>.env</code>, fill in your Firebase web app
            values, then restart the dev server (or rebuild before deploying).
          </p>
        </AlertDescription>
      </Alert>
    </main>
  );
}
