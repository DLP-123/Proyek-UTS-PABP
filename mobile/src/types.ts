export type StatusLaporan = "Baru" | "Diproses" | "Selesai" | "Ditolak";

export interface LaporanInput {
  judul: string;
  deskripsi?: string;
  kategori?: string;
  lokasi?: string;
  anonim?: boolean;
  nama?: string;
  email?: string;
  telepon?: string;
}

export interface LaporanDibuat {
  id: number;
  kode_pelacakan: string;
  judul: string;
  status: StatusLaporan;
  is_anonim: number;
}

export interface RiwayatPenanganan {
  catatan: string | null;
  status_baru: StatusLaporan | null;
  created_at: string;
}

export interface HasilLacak {
  kode_pelacakan: string;
  judul: string;
  kategori: string | null;
  lokasi: string | null;
  status: StatusLaporan;
  created_at: string;
  updated_at: string;
  riwayat: RiwayatPenanganan[];
}