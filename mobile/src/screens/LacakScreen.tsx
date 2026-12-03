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

  // Kalau dibuka dari Laporan Saya, langsung cari kode yang dipilih.
  useEffect(() => {
    if (kodeAwal) cari(kodeAwal);
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.judul}>Lacak Laporan</Text>

      <Text style={styles.label}>Kode pelacakan</Text>
      <TextInput
        style={styles.input}
        value={kode}
        onChangeText={setKode}
        placeholder="LPR-XXXXXX"
        autoCapitalize="characters"
        autoCorrect={false}
      />

      <Pressable
        style={[styles.tombol, loading && styles.tombolMati]}
        onPress={() => cari(kode)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.tombolTeks}>Cari</Text>
        )}
      </Pressable>

      {error && <Text style={styles.error}>{error}</Text>}

      {hasil && (
        <View style={styles.kartu}>
          <Text style={styles.kode}>{hasil.kode_pelacakan}</Text>
          <Text style={styles.judulLaporan}>{hasil.judul}</Text>
          <StatusBadge status={hasil.status} />

          <Text style={styles.info}>Kategori: {hasil.kategori || "-"}</Text>
          <Text style={styles.info}>Lokasi: {hasil.lokasi || "-"}</Text>
          <Text style={styles.info}>Dibuat: {formatTanggal(hasil.created_at)}</Text>
          <Text style={styles.info}>Diperbarui: {formatTanggal(hasil.updated_at)}</Text>

          <Text style={styles.subjudul}>Riwayat Penanganan</Text>
          {hasil.riwayat.length === 0 ? (
            <Text style={styles.info}>Belum ada penanganan.</Text>
          ) : (
            hasil.riwayat.map((r, i) => (
              <View key={i} style={styles.riwayat}>
                <Text style={styles.waktu}>{formatTanggal(r.created_at)}</Text>
                <Text>{r.catatan || "(tanpa catatan)"}</Text>
                {r.status_baru && <StatusBadge status={r.status_baru} />}
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  judul: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "600", color: "#475569" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
    backgroundColor: "#fff",
  },
  tombol: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 14,
  },
  tombolMati: { opacity: 0.6 },
  tombolTeks: { color: "#fff", fontWeight: "600", fontSize: 16 },
  error: { color: "#dc2626", marginTop: 12 },
  kartu: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 6,
  },
  kode: { fontSize: 13, fontWeight: "700", color: "#4f46e5", letterSpacing: 1 },
  judulLaporan: { fontSize: 18, fontWeight: "700" },
  info: { color: "#475569" },
  subjudul: { fontSize: 15, fontWeight: "700", marginTop: 12 },
  riwayat: {
    borderLeftWidth: 3,
    borderLeftColor: "#c7d2fe",
    paddingLeft: 10,
    marginTop: 6,
    gap: 4,
  },
  waktu: { fontSize: 12, color: "#64748b" },
});