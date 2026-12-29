import { auth } from "../firebase";

/**
 * Builds JSON request headers and attaches the signed-in Firebase ID token
 * when available so the server can verify caller identity and enforce
 * per-user rate limits.
 */
export async function getApiHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Proceed without bearer token if refresh transiently fails.
    }
  }
  return headers;
}
