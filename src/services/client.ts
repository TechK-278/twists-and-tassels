/* ------------------------------------------------------------------
   Service-layer plumbing.

   Every service currently runs in MOCK mode: data comes from
   /src/data and submissions are saved to localStorage. To connect a
   real backend (e.g. Node.js + Express), set VITE_API_URL in a .env
   file and fill in the `http()` branches — components won't change.
------------------------------------------------------------------- */

import type { ServiceResult } from "@/types";

export const API_URL = import.meta.env.VITE_API_URL as string | undefined;
export const IS_MOCK = !API_URL;

/** Simulated network latency so loading states are realistic in mock mode. */
export const mockDelay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const makeReference = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

export const mockResult = (prefix: string): ServiceResult => ({
  reference: makeReference(prefix),
  createdAt: new Date().toISOString(),
});

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Thin fetch wrapper used once a backend exists. */
export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);
  return res.json() as Promise<T>;
}
