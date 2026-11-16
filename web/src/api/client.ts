
const BASE_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

const TOKEN_KEY = "token";
const PETUGAS_KEY = "petugas";

export interface PetugasLogin {
  id: number;
  nama: string;
  username: string;
}


export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getPetugas(): PetugasLogin | null {
  const raw = localStorage.getItem(PETUGAS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PetugasLogin;
  } catch {
    return null;
  }
}

export function simpanSesi(token: string, petugas: PetugasLogin): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(PETUGAS_KEY, JSON.stringify(petugas));
}

export function hapusSesi(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(PETUGAS_KEY);
}


let onUnauthorized: (() => void) | null = null;
export function setOnUnauthorized(fn: (() => void) | null): void {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}


export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      0,
      "Tidak bisa terhubung ke server. Pastikan API menyala di port 3000."
    );
  }

  const body = await response.json().catch(() => null);


  if (response.status === 401 && token) {
    hapusSesi();
    onUnauthorized?.();
  }

  if (!response.ok || !body?.success) {
    throw new ApiError(
      response.status,
      body?.error ?? body?.message ?? "Terjadi kesalahan pada server."
    );
  }

  return body.data as T;
}