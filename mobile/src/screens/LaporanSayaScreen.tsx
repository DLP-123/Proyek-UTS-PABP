import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { lacakLaporan } from "../api";
import { formatTanggal } from "../format";
import { getKodeTersimpan, hapusKode } from "../storage";
import StatusBadge from "../components/StatusBadge";
import type { HasilLacak } from "../types";

interface Item {
  kode: string;
  data?: HasilLacak;
  error?: string;
}

interface Props {
  onPilih: (kode: string) => void;
}

export default function LaporanSayaScreen({ onPilih }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    const daftarKode = await getKodeTersimpan();

    // allSettled: satu kode gagal tidak menggagalkan kode lainnya.
    const hasil = await Promise.allSettled(daftarKode.map((k) => lacakLaporan(k)));

    setItems(
      daftarKode.map((kode, i) => {
        const h = hasil[i];
        return h.status === "fulfilled"
          ? { kode, data: h.value }
          : { kode, error: h.reason instanceof Error ? h.reason.message : "Gagal memuat." };
      })
    );
  }, []);

  useEffect(() => {
    muat().finally(() => setLoading(false));
  }, [muat]);

  async function segarkan() {
    setRefreshing(true);
    await muat();
    setRefreshing(false);
  }

  async function handleHapus(kode: string) {
    await hapusKode(kode);
    await muat();
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={segarkan} />}
    >
      <Text style={styles.judul}>Laporan Saya</Text>

      {items.length === 0 && (
        <Text style={styles.kosong}>
          Belum ada laporan di perangkat ini. Laporan yang kamu buat akan muncul
          di sini. Tarik layar ke bawah untuk menyegarkan status.
        </Text>
      )}

      {items.map((item) =>
        item.data ? (
          <Pressable key={item.kode} style={styles.kartu} onPress={() => onPilih(item.kode)}>
            <Text style={styles.kode}>{item.kode}</Text>
            <Text style={styles.judulLaporan}>{item.data.judul}</Text>
            <StatusBadge status={item.data.status} />
            <Text style={styles.waktu}>
              Diperbarui: {formatTanggal(item.data.updated_at)}
            </Text>
          </Pressable>
        ) : (
          <View key={item.kode} style={styles.kartu}>
            <Text style={styles.kode}>{item.kode}</Text>
            <Text style={styles.error}>{item.error}</Text>
            <Pressable onPress={() => handleHapus(item.kode)}>
              <Text style={styles.hapus}>Hapus dari daftar</Text>
            </Pressable>
          </View>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  judul: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  kosong: { color: "#64748b" },
  kartu: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 6,
  },
  kode: { fontSize: 13, fontWeight: "700", color: "#4f46e5", letterSpacing: 1 },
  judulLaporan: { fontSize: 16, fontWeight: "700" },
  waktu: { fontSize: 12, color: "#64748b" },
  error: { color: "#dc2626" },
  hapus: { color: "#dc2626", fontWeight: "600" },
});