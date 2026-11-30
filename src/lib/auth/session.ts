const storageKey = 'accessToken';
const sessionChangeEvent = 'sejonglife:session-change';

interface Session {
  accessToken: string;
  studentId: string | null;
  expiresAt: number;
  cacheId: number;
}

let lastToken: string | null = null;
let lastSession: Session | null = null;
let nextCacheId = 0;

function readClaims(token: string) {
  try {
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(encoded), (character) =>
      character.charCodeAt(0),
    );
    const claims: { exp?: unknown; sub?: unknown } = JSON.parse(
      new TextDecoder().decode(bytes),
    );
    if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp * 1000))
      return null;

    const studentId =
      typeof claims.sub === 'string' || typeof claims.sub === 'number'
        ? String(claims.sub)
        : null;
    return { expiresAt: claims.exp * 1000, studentId };
  } catch {
    return null;
  }
}

export function getSession() {
  const token = localStorage.getItem(storageKey);
  if (token !== lastToken) {
    lastToken = token;
    const claims = token ? readClaims(token) : null;
    lastSession =
      token && claims
        ? { ...claims, accessToken: token, cacheId: ++nextCacheId }
        : null;
  }

  return lastSession && lastSession.expiresAt > Date.now() ? lastSession : null;
}

export function startSession(accessToken: string) {
  const claims = readClaims(accessToken);
  if (!claims || claims.expiresAt <= Date.now()) {
    throw new Error('유효한 로그인 정보를 받지 못했어요.');
  }

  localStorage.setItem(storageKey, accessToken);
  window.dispatchEvent(new Event(sessionChangeEvent));
}

export function endSession(expectedAccessToken?: string) {
  const stored = localStorage.getItem(storageKey);
  if (
    !stored ||
    (expectedAccessToken !== undefined && stored !== expectedAccessToken)
  )
    return;

  localStorage.removeItem(storageKey);
  getSession();
  window.dispatchEvent(new Event(sessionChangeEvent));
}

export function clearInvalidSession() {
  const token = localStorage.getItem(storageKey);
  if (token && !getSession()) endSession(token);
}

export function subscribeToSession(listener: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (
      event.storageArea === localStorage &&
      (event.key === storageKey || event.key === null)
    ) {
      listener();
    }
  };

  window.addEventListener(sessionChangeEvent, listener);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(sessionChangeEvent, listener);
    window.removeEventListener('storage', handleStorage);
  };
}
