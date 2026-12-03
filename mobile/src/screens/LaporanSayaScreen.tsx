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
import { gaya, jarak, radius, warna } from "../theme";
import type { HasilLacak, StatusLaporan } from "../types";

interface Item {
  kode: string;
  data?: HasilLacak;
  error?: string;
}

interface Props {
  onPilih: (kode: string) => void;
}

// "" = semua status.
const OPSI_FILTER: (StatusLaporan | "")[] = ["", "Baru", "Diproses", "Selesai", "Ditolak"];

export default function LaporanSayaScreen({ onPilih }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // ---- FITUR BARU: filter status ----
  const [filter, setFilter] = useState<StatusLaporan | "">("");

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

  // Jumlah laporan per status, untuk label chip. "" = jumlah semua kode.
  function hitung(opsi: StatusLaporan | ""): number {
    if (opsi === "") return items.length;
    return items.filter((i) => i.data?.status === opsi).length;
  }

  // Item error (kode tidak ditemukan) hanya tampil di filter "Semua".
  const tampil = items.filter((i) => filter === "" || i.data?.status === filter);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} color={warna.primer} />;
  }

  return (
    <ScrollView
      contentContainerStyle={gaya.layar}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={segarkan} />}
    >
      <Text style={gaya.judul}>Laporan Saya</Text>
      <Text style={gaya.subjudul}>Tarik layar ke bawah untuk menyegarkan status.</Text>

      {items.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipBaris}
        >
          {OPSI_FILTER.map((o) => {
            const aktif = filter === o;
            return (
              <Pressable
                key={o || "semua"}
                onPress={() => setFilter(o)}
                style={[styles.chip, aktif && styles.chipAktif]}
              >
                <Text style={[styles.chipTeks, aktif && styles.chipTeksAktif]}>
                  {o || "Semua"} ({hitung(o)})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {items.length === 0 && (
        <Text style={styles.kosong}>
          Belum ada laporan di perangkat ini. Laporan yang kamu buat akan muncul di sini.
        </Text>
      )}

      {items.length > 0 && tampil.length === 0 && (
        <Text style={styles.kosong}>Tidak ada laporan berstatus "{filter}".</Text>
      )}

      {tampil.map((item) =>
        item.data ? (
          <Pressable key={item.kode} style={gaya.kartu} onPress={() => onPilih(item.kode)}>
            <Text style={styles.kode}>{item.kode}</Text>
            <Text style={styles.judulLaporan}>{item.data.judul}</Text>
            <StatusBadge status={item.data.status} />
            <Text style={styles.waktu}>
              Diperbarui {formatTanggal(item.data.updated_at)}
            </Text>
          </Pressable>
        ) : (
          <View key={item.kode} style={gaya.kartu}>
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
  chipBaris: { gap: jarak.sm, paddingBottom: jarak.md },
  chip: {
    paddingHorizontal: jarak.md,
    paddingVertical: 7,
    borderRadius: radius.pil,
    backgroundColor: warna.kartu,
    borderWidth: 1,
    borderColor: warna.garis,
  },
  chipAktif: { backgroundColor: warna.primer, borderColor: warna.primer },
  chipTeks: { color: warna.teksRedup, fontWeight: "600", fontSize: 13 },
  chipTeksAktif: { color: "#fff" },
  kosong: { color: warna.teksRedup, marginTop: jarak.sm },
  kode: { fontSize: 12, fontWeight: "800", color: warna.primer, letterSpacing: 1.5 },
  judulLaporan: { fontSize: 17, fontWeight: "800", color: warna.teks, marginVertical: 4 },
  waktu: { fontSize: 12, color: warna.teksRedup, marginTop: 6 },
  error: { color: warna.bahaya, marginTop: 4 },
  hapus: { color: warna.bahaya, fontWeight: "700", marginTop: jarak.sm },
});