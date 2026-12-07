/**
 * Defensive access to browser storage.
 * Some privacy modes and embedded browser contexts disable Storage APIs.
 */
export function getStoredValue(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setStoredValue(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Persistence is optional; the in-memory UI state remains usable.
  }
}
