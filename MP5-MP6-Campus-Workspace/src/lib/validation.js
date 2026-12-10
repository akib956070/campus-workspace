// Accepts "ac.bd" itself and any subdomain, e.g. student@iiuc.ac.bd.
// Rejects look-alikes such as user@fakeac.bd or user@iiuc.ac.bd.evil.com.
const INSTITUTIONAL_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/i;

export const INSTITUTIONAL_EMAIL_MESSAGE =
  "Use your institutional email address ending in @ac.bd (for example, student@iiuc.ac.bd).";

export function isInstitutionalEmail(email) {
  return typeof email === "string" && INSTITUTIONAL_EMAIL.test(email.trim());
}

export const MIN_PASSWORD_LENGTH = 8;

export function validateCredentials(email, password) {
  if (!email.trim()) return "Enter your institutional email address.";
  if (!isInstitutionalEmail(email)) return INSTITUTIONAL_EMAIL_MESSAGE;
  if (!password) return "Enter your password.";
  return "";
}

export function validateRegistration(email, password, confirmPassword) {
  if (!email.trim()) return "Enter your institutional email address.";
  if (!isInstitutionalEmail(email)) return INSTITUTIONAL_EMAIL_MESSAGE;
  if (password.length < MIN_PASSWORD_LENGTH)
    return `Use a password with at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (password !== confirmPassword) return "The two passwords do not match.";
  return "";
}

export const NOTE_TITLE_MAX = 120;
export const NOTE_CONTENT_MAX = 5000;

export function validateNote({ title, content }) {
  if (!title.trim()) return "Give the note a title.";
  if (title.trim().length > NOTE_TITLE_MAX)
    return `Keep the title under ${NOTE_TITLE_MAX} characters.`;
  if (!content.trim()) return "Write some content for the note.";
  if (content.trim().length > NOTE_CONTENT_MAX)
    return `Keep the note under ${NOTE_CONTENT_MAX} characters.`;
  return "";
}

const AUTH_ERRORS = {
  "app/invalid-domain": INSTITUTIONAL_EMAIL_MESSAGE,
  "auth/invalid-email": "That email address is not valid.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": `Use a password with at least ${MIN_PASSWORD_LENGTH} characters.`,
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/user-disabled": "This account has been disabled.",
};

export function friendlyAuthError(error) {
  return AUTH_ERRORS[error?.code] || "Something went wrong. Please try again.";
}
