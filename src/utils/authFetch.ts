function getWorkspaceHeaderId(): string {
  try {
    const existing = localStorage.getItem('hb_workspace_id');
    if (existing) return existing;
    const created = `ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('hb_workspace_id', created);
    return created;
  } catch {
    return 'default-workspace';
  }
}

export function registerSessionExpiredHandler(_handler: () => void) {
  // No login system active; retained as no-op for compatibility
}

export async function getFreshAuthHeaders(_forceRefresh = false): Promise<Record<string, string>> {
  return {
    'X-Workspace-Id': getWorkspaceHeaderId(),
  };
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  headers.set('X-Workspace-Id', getWorkspaceHeaderId());
  return fetch(input, { ...init, headers });
}
