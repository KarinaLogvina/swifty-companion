const BASE = 'https://api.intra.42.fr';
const TIMEOUT_MS = 15_000;

// Read from .env, which is ignored by git.
const UID = process.env.EXPO_PUBLIC_FT_UID;
const SECRET = process.env.EXPO_PUBLIC_FT_SECRET;

/** An error whose message can be shown to the user. */
export class ApiError extends Error {}

export type Skill = { name: string; level: number };
export type Project = { id: number; name: string; mark: number | null; passed: boolean };
export type User = {
  login: string;
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  wallet: number;
  points: number;
  level: number;
  image: string | null;
  imageFull: string | null;
  skills: Skill[];
  projects: Project[];
};

/** The part of the API answer that the app uses. */
type RawUser = {
  login: string;
  displayname: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  wallet: number | null;
  correction_point: number | null;
  image: { link: string | null; versions?: { medium?: string } } | null;
  cursus_users: { level: number; cursus: { slug: string }; skills: Skill[] }[];
  projects_users: {
    id: number;
    status: string;
    final_mark: number | null;
    'validated?': boolean | null;
    project: { name: string };
  }[];
};

async function request(path: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(BASE + path, { ...init, signal: controller.signal });
  } catch {
    throw new ApiError('Network error. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

function failure(status: number): ApiError {
  if (status === 401) return new ApiError('Authentication failed. Check the API credentials.');
  if (status === 403) return new ApiError('Access denied by the 42 API.');
  if (status === 404) return new ApiError('Login not found.');
  if (status === 429) return new ApiError('Too many requests. Wait a moment and try again.');
  if (status >= 500) return new ApiError('The 42 API is unavailable. Try again later.');
  return new ApiError(`Request failed (HTTP ${status}).`);
}

type Token = { value: string; expiresAt: number };

// The promise is cached, so simultaneous calls share one token request.
let cached: Promise<Token> | null = null;

async function createToken(): Promise<Token> {
  if (!UID || !SECRET) {
    throw new ApiError('Missing API credentials. Fill in .env and restart the app.');
  }
  const response = await request('/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: UID,
      client_secret: SECRET,
    }).toString(),
  });
  if (!response.ok) throw failure(response.status);
  const json: { access_token: string; expires_in: number } = await response.json();
  // Expire one minute early to avoid using a token that is about to die.
  return { value: json.access_token, expiresAt: Date.now() + (json.expires_in - 60) * 1000 };
}

/** Returns the cached token and creates a new one only when it has expired. */
async function getToken(): Promise<string> {
  const current = cached;
  if (current) {
    const token = await current.catch(() => null);
    if (token && Date.now() < token.expiresAt) return token.value;
    if (cached === current) cached = null;
  }
  cached ??= createToken();
  return (await cached).value;
}

export async function fetchUser(login: string): Promise<User> {
  const path = `/v2/users/${encodeURIComponent(login)}`;
  const get = async () =>
    request(path, { headers: { Authorization: `Bearer ${await getToken()}` } });

  let response = await get();
  // The token was rejected (expired or revoked): create a new one and retry once.
  if (response.status === 401) {
    cached = null;
    response = await get();
  }
  if (!response.ok) throw failure(response.status);

  try {
    return toUser(await response.json());
  } catch {
    throw new ApiError('The server sent an unexpected answer.');
  }
}

function toUser(raw: RawUser): User {
  // Prefer the main cursus, otherwise take the most recent one.
  const cursus =
    raw.cursus_users.find((c) => c.cursus.slug === '42cursus') ?? raw.cursus_users.at(-1);

  return {
    login: raw.login,
    name: raw.displayname ?? '',
    email: raw.email,
    phone: raw.phone,
    location: raw.location,
    wallet: raw.wallet ?? 0,
    points: raw.correction_point ?? 0,
    level: cursus?.level ?? 0,
    image: raw.image?.versions?.medium ?? raw.image?.link ?? null,
    imageFull: raw.image?.link ?? raw.image?.versions?.medium ?? null,
    skills: [...(cursus?.skills ?? [])].sort((a, b) => b.level - a.level),
    projects: raw.projects_users
      .filter((p) => p.status === 'finished')
      .map((p) => ({
        id: p.id,
        name: p.project.name,
        mark: p.final_mark,
        passed: p['validated?'] === true,
      })),
  };
}
