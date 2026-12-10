import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { friendlyAuthError } from "@/lib/validation";

export default function VerifyEmailGate() {
  const { user, resendVerification, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action, successMessage) {
    setBusy(true);
    setFeedback(null);
    try {
      const result = await action();
      if (result === false) {
        setFeedback({
          type: "destructive",
          message: "Your email is not verified yet. Open the link in your inbox, then try again.",
        });
      } else if (successMessage) {
        setFeedback({ type: "success", message: successMessage });
      }
    } catch (error) {
      setFeedback({ type: "destructive", message: friendlyAuthError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <MailCheck className="h-8 w-8 text-primary" aria-hidden="true" />
        <CardTitle>Verify your email to continue</CardTitle>
        <CardDescription>
          We sent a verification link to <strong>{user?.email}</strong>. Open it, then come back
          and continue. Check your spam folder if you cannot find it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {feedback && (
          <Alert variant={feedback.type}>
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button disabled={busy} onClick={() => run(refreshUser)}>
            I have verified my email
          </Button>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => run(resendVerification, "Verification email sent again.")}
          >
            Resend email
          </Button>
          <Button variant="ghost" disabled={busy} onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
