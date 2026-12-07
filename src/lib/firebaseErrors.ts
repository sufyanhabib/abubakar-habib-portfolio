import { OperationType } from "@/firebase";

export type FirebaseErrorScope = "admin" | "contact" | "content";

export function isStructuredFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  try {
    const parsed: unknown = JSON.parse(error.message);
    return Boolean(
      parsed &&
        typeof parsed === "object" &&
        "operationType" in parsed &&
        "authInfo" in parsed
    );
  } catch {
    return false;
  }
}

export function getNormalizedFirebaseErrorText(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code || "").toLowerCase()
      : "";

  let rawMessage = error instanceof Error ? error.message : String(error ?? "");
  if (isStructuredFirestoreError(error) && error instanceof Error) {
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) rawMessage = parsed.error;
    } catch {
      // Keep rawMessage
    }
  }
  return `${code} ${rawMessage}`.toLowerCase();
}

export function isFirestoreIndexError(error: unknown): boolean {
  const normalized = getNormalizedFirebaseErrorText(error);
  return (
    normalized.includes("failed-precondition") ||
    normalized.includes("requires an index") ||
    normalized.includes("create_composite")
  );
}

export function getFriendlyFirebaseError(
  error: unknown,
  options: {
    scope?: FirebaseErrorScope;
    operationType?: OperationType;
  } = {}
): string {
  const { scope = "admin", operationType } = options;
  const normalized = getNormalizedFirebaseErrorText(error);

  if (
    normalized.includes("auth/popup-closed-by-user") ||
    normalized.includes("auth/cancelled-popup-request")
  ) {
    return "Google sign-in was closed before completing. Click Continue with Google to try again.";
  }
  if (normalized.includes("auth/popup-blocked")) {
    return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";
  }
  if (normalized.includes("auth/network-request-failed")) {
    return "Network error during authentication. Please check your connection and retry.";
  }

  if (
    normalized.includes("permission-denied") ||
    normalized.includes("missing or insufficient permissions")
  ) {
    if (scope === "contact") {
      return "Your message couldn't be accepted. Please verify your name, email, and message length and try again.";
    }
    if (scope === "content") {
      return "Permission denied. Make sure you are signed in with the authorized admin account.";
    }
    return "Permission denied by Firestore rules. Verify you are signed in with the authorized admin account.";
  }

  if (
    normalized.includes("unavailable") ||
    normalized.includes("client is offline") ||
    normalized.includes("could not reach cloud firestore") ||
    normalized.includes("network")
  ) {
    if (scope === "contact") {
      return "Unable to reach the messaging service right now. Please check your connection and try again.";
    }
    return "Unable to reach Cloud Firestore right now. Check your internet connection and retry.";
  }

  if (
    normalized.includes("resource-exhausted") ||
    normalized.includes("quota exceeded")
  ) {
    return scope === "contact"
      ? "The messaging service is temporarily busy. Please try again later or reach out by email."
      : "Firebase quota is temporarily busy. Please try again in a moment.";
  }

  if (normalized.includes("deadline-exceeded") || normalized.includes("timed out")) {
    return "The request timed out. Please try again in a moment.";
  }

  if (normalized.includes("not-found")) {
    if (scope === "content") {
      return "That item could not be found in Firestore — it may have already been deleted.";
    }
    return "That message no longer exists — it may have already been deleted.";
  }

  if (scope === "contact") {
    return "Couldn't send your message right now. Please try again or reach out directly by email.";
  }

  if (scope === "content") {
    switch (operationType) {
      case OperationType.LIST:
        return "Couldn't load live content from Firestore right now.";
      case OperationType.CREATE:
      case OperationType.UPDATE:
      case OperationType.WRITE:
        return "Couldn't save your changes. Please check the fields and try again.";
      case OperationType.DELETE:
        return "Couldn't delete this item right now. Please try again.";
      default:
        return "Something went wrong while syncing portfolio content.";
    }
  }

  switch (operationType) {
    case OperationType.LIST:
      return "Couldn't load inbox messages right now. Please retry.";
    case OperationType.UPDATE:
      return "Couldn't update the message status. Please try again.";
    case OperationType.DELETE:
      return "Couldn't delete the message. Please try again.";
    default:
      return "Something went wrong while communicating with Firebase. Please try again.";
  }
}
