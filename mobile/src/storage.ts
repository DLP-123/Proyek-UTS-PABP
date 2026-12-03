import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "kode_laporan";

// Membaca daftar kode yang tersimpan di HP. Kalau kosong atau rusak, kembalikan [].
export async function getKodeTersimpan(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

// Menambah kode baru di urutan paling atas (tidak menyimpan kode ganda).
export async function simpanKode(kode: string): Promise<void> {
  const daftar = await getKodeTersimpan();
  if (daftar.includes(kode)) return;
  await AsyncStorage.setItem(KEY, JSON.stringify([kode, ...daftar]));
}

// Menghapus satu kode dari daftar tersimpan.
export async function hapusKode(kode: string): Promise<void> {
  const daftar = await getKodeTersimpan();
  await AsyncStorage.setItem(KEY, JSON.stringify(daftar.filter((k) => k !== kode)));
}