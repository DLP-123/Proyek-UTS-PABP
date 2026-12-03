import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { buatLaporan } from "../api";
import { simpanKode } from "../storage";
import { gaya, jarak, warna } from "../theme";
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
  // true selama 2 detik setelah kode disalin.
  const [tersalin, setTersalin] = useState(false);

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
    setTersalin(false);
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

  // ---- FITUR BARU: salin kode ke clipboard ----
  async function salinKode() {
    if (!kodeBaru) return;
    await Clipboard.setStringAsync(kodeBaru);
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2000);
  }

  // ---- FITUR BARU: bagikan kode lewat menu share bawaan HP ----
  async function bagikanKode() {
    if (!kodeBaru) return;
    try {
      await Share.share({ message: `Kode pelacakan laporan saya: ${kodeBaru}` });
    } catch {
      // Pengguna menutup menu bagikan: tidak perlu ditangani.
    }
  }

  // ---- Tampilan setelah sukses ----
  if (kodeBaru) {
    return (
      <ScrollView contentContainerStyle={gaya.layar}>
        <View style={[gaya.kartu, styles.kartuSukses]}>
          <Text style={styles.centang}>✅</Text>
          <Text style={gaya.judul}>Laporan terkirim</Text>
          <Text style={[gaya.subjudul, styles.tengah]}>
            Simpan kode ini untuk memantau status laporanmu.
          </Text>

          <Text selectable style={styles.kode}>
            {kodeBaru}
          </Text>

          <Pressable style={[gaya.tombolSekunder, styles.penuh]} onPress={salinKode}>
            <Text style={gaya.tombolSekunderTeks}>
              {tersalin ? "Tersalin ✓" : "📋 Salin Kode"}
            </Text>
          </Pressable>
          <Pressable style={[gaya.tombolSekunder, styles.penuh]} onPress={bagikanKode}>
            <Text style={gaya.tombolSekunderTeks}>📤 Bagikan</Text>
          </Pressable>
        </View>

        <Pressable style={gaya.tombol} onPress={resetForm}>
          <Text style={gaya.tombolTeks}>Buat Laporan Lagi</Text>
        </Pressable>
      </ScrollView>
    );
  }

  // ---- Tampilan form ----
  return (
    <ScrollView contentContainerStyle={gaya.layar} keyboardShouldPersistTaps="handled">
      <Text style={gaya.judul}>Buat Laporan</Text>
      <Text style={gaya.subjudul}>Laporkan keluhan fasilitas atau layanan kampus.</Text>

      <View style={gaya.kartu}>
        <Text style={gaya.judulKartu}>Identitas</Text>

        <View style={styles.baris}>
          <View style={styles.barisTeks}>
            <Text style={styles.labelBaris}>Laporkan sebagai anonim</Text>
            <Text style={styles.catatanKecil}>
              Identitasmu tidak disimpan. Status tetap bisa dipantau lewat kode.
            </Text>
          </View>
          <Switch
            value={anonim}
            onValueChange={setAnonim}
            trackColor={{ true: warna.primer }}
          />
        </View>

        {!anonim && (
          <>
            <Text style={gaya.label}>Nama (wajib)</Text>
            <TextInput style={gaya.input} value={nama} onChangeText={setNama} />

            <Text style={gaya.label}>Email</Text>
            <TextInput
              style={gaya.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={gaya.label}>Telepon</Text>
            <TextInput
              style={gaya.input}
              value={telepon}
              onChangeText={setTelepon}
              keyboardType="phone-pad"
            />
          </>
        )}
      </View>

      <View style={gaya.kartu}>
        <Text style={gaya.judulKartu}>Isi Laporan</Text>

        <Text style={gaya.label}>Judul (wajib)</Text>
        <TextInput style={gaya.input} value={judul} onChangeText={setJudul} />

        <Text style={gaya.label}>Deskripsi</Text>
        <TextInput
          style={[gaya.input, gaya.inputBesar]}
          value={deskripsi}
          onChangeText={setDeskripsi}
          multiline
        />

        <Text style={gaya.label}>Kategori</Text>
        <TextInput style={gaya.input} value={kategori} onChangeText={setKategori} />

        <Text style={gaya.label}>Lokasi</Text>
        <TextInput style={gaya.input} value={lokasi} onChangeText={setLokasi} />
      </View>

      {formError && <Text style={gaya.error}>{formError}</Text>}

      <Pressable
        style={[gaya.tombol, submitting && gaya.tombolMati]}
        onPress={handleKirim}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={gaya.tombolTeks}>Kirim Laporan</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kartuSukses: { alignItems: "center", paddingVertical: jarak.xl },
  centang: { fontSize: 40, marginBottom: jarak.sm },
  tengah: { textAlign: "center" },
  kode: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: 2,
    color: warna.primer,
    marginBottom: jarak.md,
  },
  penuh: { alignSelf: "stretch" },
  baris: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  barisTeks: { flex: 1, paddingRight: jarak.md },
  labelBaris: { fontSize: 15, fontWeight: "600", color: warna.teks },
  catatanKecil: { fontSize: 12, color: warna.teksRedup, marginTop: 2 },
});