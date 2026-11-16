import { request } from "./client";
import type {
  Laporan,
  Penanganan,
  StatistikLaporan,
  StatusLaporan,
} from "../types";

export function getLaporan(
  status?: StatusLaporan,
  search?: string
): Promise<Laporan[]> {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search) params.set("search", search);

  const query = params.toString();
  return request<Laporan[]>(`/laporan${query ? `?${query}` : ""}`);
}

export function getLaporanById(id: number): Promise<Laporan> {
  return request<Laporan>(`/laporan/${id}`);
}

export function getPenangananLaporan(id: number): Promise<Penanganan[]> {
  return request<Penanganan[]>(`/laporan/${id}/penanganan`);
}

export function getStatistik(): Promise<StatistikLaporan> {
  return request<StatistikLaporan>("/laporan/statistik");
}