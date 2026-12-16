import * as SecureStore from "expo-secure-store";

const KEYS = {
  token: "access_token",
  refreshToken: "refresh_token",
  email: "user_email",
  lastActivity: "last_activity_at",
  guidelinesAck: "guidelines_acknowledged",
} as const;

const SESSION_TTL_MS = 10 * 60 * 1000;
const TOUCH_THROTTLE_MS = 30 * 1000;

type SessionCache = {
  token: string | null;
  refreshToken: string | null;
  email: string | null;
  lastActivity: number;
  guidelinesAck: boolean;
};

let cache: SessionCache = {
  token: null,
  refreshToken: null,
  email: null,
  lastActivity: 0,
  guidelinesAck: false,
};
let hydrated = false;
let hydratePromise: Promise<void> | null = null;
let lastTouchAt = 0;

function hydrate(): Promise<void> {
  if (hydrated) return Promise.resolve();
  if (!hydratePromise) {
    hydratePromise = Promise.all([
      SecureStore.getItemAsync(KEYS.token),
      SecureStore.getItemAsync(KEYS.refreshToken),
      SecureStore.getItemAsync(KEYS.email),
      SecureStore.getItemAsync(KEYS.lastActivity),
      SecureStore.getItemAsync(KEYS.guidelinesAck),
    ])
      .then(([token, refreshToken, email, lastActivity, guidelinesAck]) => {
        const parsedActivity = lastActivity ? Number(lastActivity) : 0;
        cache = {
          token,
          refreshToken,
          email,
          lastActivity: Number.isFinite(parsedActivity) ? parsedActivity : 0,
          guidelinesAck: guidelinesAck === "true",
        };
        lastTouchAt = cache.lastActivity;
        hydrated = true;
      })
      .catch(() => {
        hydrated = true;
      })
      .finally(() => {
        hydratePromise = null;
      });
  }
  return hydratePromise;
}

// Start hydrating immediately on module load so boot doesn't wait serially.
void hydrate();

export const session = {
  hydrate,

  setTokens: async (accessToken: string, refreshToken: string): Promise<void> => {
    const now = Date.now();
    lastTouchAt = now;
    cache.token = accessToken;
    cache.refreshToken = refreshToken;
    cache.lastActivity = now;
    hydrated = true;
    await Promise.all([
      SecureStore.setItemAsync(KEYS.token, accessToken),
      SecureStore.setItemAsync(KEYS.refreshToken, refreshToken),
      SecureStore.setItemAsync(KEYS.lastActivity, String(now)),
    ]);
  },

  touch: async (): Promise<void> => {
    const now = Date.now();
    if (now - lastTouchAt < TOUCH_THROTTLE_MS) return;
    lastTouchAt = now;
    cache.lastActivity = now;
    await SecureStore.setItemAsync(KEYS.lastActivity, String(now));
  },

  isValid: async (): Promise<boolean> => {
    await hydrate();
    return Boolean(
      cache.token && cache.lastActivity && Date.now() - cache.lastActivity < SESSION_TTL_MS,
    );
  },

  setEmail: async (email: string): Promise<void> => {
    cache.email = email;
    await SecureStore.setItemAsync(KEYS.email, email);
  },

  getToken: async (): Promise<string | null> => {
    await hydrate();
    return cache.token;
  },

  getRefreshToken: async (): Promise<string | null> => {
    await hydrate();
    return cache.refreshToken;
  },

  getEmail: async (): Promise<string | null> => {
    await hydrate();
    return cache.email;
  },

  peekGuidelinesAcknowledged: (): boolean | null => (hydrated ? cache.guidelinesAck : null),

  isGuidelinesAcknowledged: async (): Promise<boolean> => {
    await hydrate();
    return cache.guidelinesAck;
  },

  acknowledgeGuidelines: async (): Promise<void> => {
    cache.guidelinesAck = true;
    await SecureStore.setItemAsync(KEYS.guidelinesAck, "true");
  },

  clearTokens: async (): Promise<void> => {
    lastTouchAt = 0;
    cache = { token: null, refreshToken: null, email: null, lastActivity: 0, guidelinesAck: false };
    hydrated = true;
    await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
  },
};
