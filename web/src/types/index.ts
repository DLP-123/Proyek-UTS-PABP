// Union type: variabel hanya boleh berisi salah satu dari empat string ini.
export type StatusLaporan = "Baru" | "Diproses" | "Selesai" | "Ditolak";
// Daftar status valid, dipakai untuk mengisi dropdown.
export const DAFTAR_STATUS: StatusLaporan[] = [
  "Baru",
  "Diproses",
  "Selesai",
  "Ditolak",
];

export interface Pelapor {
  id: number;
  nama: string;
  email: string | null;
  telepon: string | null;
  created_at: string;
  updated_at: string;
}

export interface Laporan {
  id: number;
  pelapor_id: number | null; // null = laporan anonim
  is_anonim: number; // 0 atau 1
  kode_pelacakan: string;
  judul: string;
  deskripsi: string | null;
  kategori: string | null;
  lokasi: string | null;
  status: StatusLaporan;
  created_at: string;
  updated_at: string;
  pelapor_nama: string | null;
  pelapor_email: string | null;
  pelapor_telepon: string | null;
}

export interface StatistikLaporan {
  total: number;
  Baru: number;
  Diproses: number;
  Selesai: number;
  Ditolak: number;
}

export interface Penanganan {
  id: number;
  laporan_id: number;
  petugas: string;
  catatan: string | null;
  status_baru: StatusLaporan | null;
  created_at: string;
}