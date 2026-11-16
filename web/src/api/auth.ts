import { request, simpanSesi } from "./client";
import type { PetugasLogin } from "./client";

interface LoginResult {
  token: string;
  petugas: PetugasLogin;
}

export async function login(
  username: string,
  password: string
): Promise<PetugasLogin> {
  const data = await request<LoginResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  simpanSesi(data.token, data.petugas);
  return data.petugas;
}