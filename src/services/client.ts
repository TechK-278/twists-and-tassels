/* ------------------------------------------------------------------
   API client. All data lives in the backend (api/index.ts → Neon
   Postgres). Locally, run `npm run dev` (vercel dev) so /api works.
------------------------------------------------------------------- */

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("Can't reach the server. Please check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || `Request failed (${res.status})`, res.status);
  return data as T;
}

export const post = <T>(path: string, payload: unknown, method = "POST") =>
  http<T>(path, { method, body: JSON.stringify(payload) });
