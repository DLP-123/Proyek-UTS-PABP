import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { lacakLaporan } from "../api";
import { formatTanggal } from "../format";
import StatusBadge from "../components/StatusBadge";
import { gaya, jarak, radius, warna } from "../theme";
import type { HasilLacak } from "../types";

interface Props {
  kodeAwal?: string;
}

export default function LacakScreen({ kodeAwal }: Props) {
  const [kode, setKode] = useState(kodeAwal ?? "");
  const [hasil, setHasil] = useState<HasilLacak | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cari(k: string) {
    if (!k.trim()) {
      setError("Masukkan kode pelacakan.");
      return;
    }
    setLoading(true);
    setError(null);
    setHasil(null);
    try {
      setHasil(await lacakLaporan(k));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal melacak laporan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (kodeAwal) cari(kodeAwal);
  }, []);

  return (
    <ScrollView contentContainerStyle={gaya.layar} keyboardShouldPersistTaps="handled">
      <Text style={gaya.judul}>Lacak Laporan</Text>
      <Text style={gaya.subjudul}>Masukkan kode untuk melihat status dan riwayat penanganan.</Text>

      <View style={gaya.kartu}>
        <Text style={[gaya.label, styles.labelAtas]}>Kode pelacakan</Text>
        <TextInput
          style={gaya.input}
          value={kode}
          onChangeText={setKode}
          placeholder="LPR-XXXXXX"
          autoCapitalize="characters"
          autoCorrect={false}
        />

        <Pressable
          style={[gaya.tombol, loading && gaya.tombolMati]}
          onPress={() => cari(kode)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={gaya.tombolTeks}>Cari</Text>
          )}
        </Pressable>
      </View>

      {error && <Text style={gaya.error}>{error}</Text>}

      {hasil && (
        <View style={gaya.kartu}>
          <Text style={styles.kode}>{hasil.kode_pelacakan}</Text>
          <Text style={styles.judulLaporan}>{hasil.judul}</Text>
          <StatusBadge status={hasil.status} />

          <View style={styles.info}>
            <Text style={styles.infoTeks}>📍 {hasil.lokasi || "-"}</Text>
            <Text style={styles.infoTeks}>🏷️ {hasil.kategori || "-"}</Text>
            <Text style={styles.infoTeks}>🕒 Dibuat {formatTanggal(hasil.created_at)}</Text>
            <Text style={styles.infoTeks}>🔄 Diperbarui {formatTanggal(hasil.updated_at)}</Text>
          </View>

          <Text style={gaya.judulKartu}>Riwayat Penanganan</Text>
          {hasil.riwayat.length === 0 ? (
            <Text style={styles.infoTeks}>Belum ada penanganan.</Text>
          ) : (
            hasil.riwayat.map((r, i) => (
              <View key={i} style={styles.langkah}>
                <View style={styles.titik} />
                <View style={styles.langkahIsi}>
                  <Text style={styles.waktu}>{formatTanggal(r.created_at)}</Text>
                  <Text style={styles.catatan}>{r.catatan || "(tanpa catatan)"}</Text>
                  {r.status_baru && <StatusBadge status={r.status_baru} />}
                </View>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  labelAtas: { marginTop: 0 },
  kode: { fontSize: 13, fontWeight: "800", color: warna.primer, letterSpacing: 1.5 },
  judulLaporan: { fontSize: 19, fontWeight: "800", color: warna.teks, marginVertical: jarak.xs },
  info: {
    backgroundColor: "#f8fafc",
    borderRadius: radius.md,
    padding: jarak.md,
    marginVertical: jarak.md,
    gap: 4,
  },
  infoTeks: { color: warna.teksRedup, fontSize: 14 },
  langkah: { flexDirection: "row", marginTop: jarak.sm },
  titik: {
    width: 10,
    height: 10,
    borderRadius: radius.pil,
    backgroundColor: warna.primer,
    marginTop: 5,
    marginRight: jarak.md,
  },
  langkahIsi: {
    flex: 1,
    gap: 4,
    borderLeftWidth: 2,
    borderLeftColor: "#c7d2fe",
    paddingLeft: jarak.md,
    marginLeft: -15,
    paddingBottom: jarak.sm,
  },
  waktu: { fontSize: 12, color: warna.teksRedup },
  catatan: { color: warna.teks, fontSize: 14 },
});