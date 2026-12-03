import type { HasilLacak, LaporanDibuat, LaporanInput } from "./types";

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://10.103.129.159:3000/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new ApiError(0, "Tidak bisa terhubung ke server. Cek koneksi dan alamat API.");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    throw new ApiError(
      response.status,
      body?.error ?? body?.message ?? "Terjadi kesalahan pada server."
    );
  }
  return body.data as T;
}

export function buatLaporan(input: LaporanInput): Promise<LaporanDibuat> {
  return request<LaporanDibuat>("/laporan", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function lacakLaporan(kode: string): Promise<HasilLacak> {
  return request<HasilLacak>(`/laporan/lacak/${encodeURIComponent(kode.trim())}`);
}