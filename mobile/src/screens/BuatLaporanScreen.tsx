import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { buatLaporan } from "../api";
import { simpanKode } from "../storage";
import type { LaporanInput } from "../types";

export default function BuatLaporanScreen() {
  const [anonim, setAnonim] = useState(false);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [kategori, setKategori] = useState("");
  const [lokasi, setLokasi] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // Berisi kode pelacakan setelah laporan berhasil dibuat.
  const [kodeBaru, setKodeBaru] = useState<string | null>(null);

  function resetForm() {
    setAnonim(false);
    setNama("");
    setEmail("");
    setTelepon("");
    setJudul("");
    setDeskripsi("");
    setKategori("");
    setLokasi("");
    setFormError(null);
    setKodeBaru(null);
  }

  async function handleKirim() {
    if (!judul.trim()) {
      setFormError("Judul wajib diisi.");
      return;
    }
    if (!anonim && !nama.trim()) {
      setFormError("Nama wajib diisi, atau aktifkan mode anonim.");
      return;
    }

    // Field kosong tidak dikirim (undefined dibuang saat JSON.stringify).
    const input: LaporanInput = {
      judul: judul.trim(),
      deskripsi: deskripsi.trim() || undefined,
      kategori: kategori.trim() || undefined,
      lokasi: lokasi.trim() || undefined,
      anonim,
      // Identitas hanya dikirim kalau tidak anonim.
      nama: anonim ? undefined : nama.trim(),
      email: anonim ? undefined : email.trim() || undefined,
      telepon: anonim ? undefined : telepon.trim() || undefined,
    };

    setSubmitting(true);
    setFormError(null);
    try {
      const hasil = await buatLaporan(input);
      await simpanKode(hasil.kode_pelacakan);
      setKodeBaru(hasil.kode_pelacakan);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal mengirim laporan.");
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Tampilan setelah sukses ----
  if (kodeBaru) {
    return (
      <View style={styles.container}>
        <Text style={styles.judul}>Laporan terkirim ✅</Text>
        <Text style={styles.label}>Kode pelacakan kamu:</Text>
        <Text selectable style={styles.kode}>
          {kodeBaru}
        </Text>
        <Text style={styles.catatan}>
          Simpan kode ini. Kode juga tersimpan di menu Laporan Saya, dan bisa
          dipakai di menu Lacak untuk melihat status laporan.
        </Text>
        <Pressable style={styles.tombol} onPress={resetForm}>
          <Text style={styles.tombolTeks}>Buat Laporan Lagi</Text>
        </Pressable>
      </View>
    );
  }

  // ---- Tampilan form ----
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.judul}>Buat Laporan</Text>

      <View style={styles.baris}>
        <Text style={styles.labelBaris}>Laporkan sebagai anonim</Text>
        <Switch value={anonim} onValueChange={setAnonim} />
      </View>

      {!anonim && (
        <>
          <Text style={styles.label}>Nama (wajib)</Text>
          <TextInput style={styles.input} value={nama} onChangeText={setNama} />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Telepon</Text>
          <TextInput
            style={styles.input}
            value={telepon}
            onChangeText={setTelepon}
            keyboardType="phone-pad"
          />
        </>
      )}

      <Text style={styles.label}>Judul (wajib)</Text>
      <TextInput style={styles.input} value={judul} onChangeText={setJudul} />

      <Text style={styles.label}>Deskripsi</Text>
      <TextInput
        style={[styles.input, styles.inputBesar]}
        value={deskripsi}
        onChangeText={setDeskripsi}
        multiline
      />

      <Text style={styles.label}>Kategori</Text>
      <TextInput style={styles.input} value={kategori} onChangeText={setKategori} />

      <Text style={styles.label}>Lokasi</Text>
      <TextInput style={styles.input} value={lokasi} onChangeText={setLokasi} />

      {formError && <Text style={styles.error}>{formError}</Text>}

      <Pressable
        style={[styles.tombol, submitting && styles.tombolMati]}
        onPress={handleKirim}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.tombolTeks}>Kirim Laporan</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  judul: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  baris: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  labelBaris: { fontSize: 15, fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "600", color: "#475569", marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
    backgroundColor: "#fff",
  },
  inputBesar: { minHeight: 90, textAlignVertical: "top" },
  error: { color: "#dc2626", marginTop: 12 },
  tombol: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
  },
  tombolMati: { opacity: 0.6 },
  tombolTeks: { color: "#fff", fontWeight: "600", fontSize: 16 },
  kode: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 1,
    marginVertical: 8,
    color: "#4f46e5",
  },
  catatan: { color: "#64748b", marginTop: 8 },
});