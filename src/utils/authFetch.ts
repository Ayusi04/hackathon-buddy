import { auth } from '../lib/firebase';

let sessionExpiredHandler: (() => void) | null = null;

export function registerSessionExpiredHandler(handler: () => void) {
  sessionExpiredHandler = handler;
}

export async function getFreshAuthHeaders(forceRefresh = false): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken(forceRefresh);
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const authHeaders = await getFreshAuthHeaders(false);
  Object.entries(authHeaders).forEach(([k, v]) => headers.set(k, v));

  let response = await fetch(input, { ...init, headers });

  if (response.status === 401 && auth.currentUser) {
    // Attempt one forced token refresh before treating session as expired
    const refreshed = await getFreshAuthHeaders(true);
    Object.entries(refreshed).forEach(([k, v]) => headers.set(k, v));
    response = await fetch(input, { ...init, headers });

    if (response.status === 401 && sessionExpiredHandler) {
      sessionExpiredHandler();
    }
  }

  return response;
}
