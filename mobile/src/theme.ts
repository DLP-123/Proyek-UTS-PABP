import { Platform, StyleSheet } from "react-native";

export const warna = {
  primer: "#4f46e5",
  primerMuda: "#eef2ff",
  latar: "#f5f7fb",
  kartu: "#ffffff",
  teks: "#0f172a",
  teksRedup: "#64748b",
  garis: "#e2e8f0",
  bahaya: "#dc2626",
  bahayaMuda: "#fee2e2",
};

export const jarak = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16, pil: 999 };

// iOS memakai shadow, Android memakai elevation.
export const bayangan = Platform.select({
  ios: {
    shadowColor: "#0f172a",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  android: { elevation: 2 },
  default: {},
});

// Gaya yang dipakai bersama oleh semua layar.
export const gaya = StyleSheet.create({
  layar: { padding: jarak.lg, paddingBottom: jarak.xl * 2 },
  judul: { fontSize: 24, fontWeight: "800", color: warna.teks },
  subjudul: {
    fontSize: 14,
    color: warna.teksRedup,
    marginTop: jarak.xs,
    marginBottom: jarak.lg,
  },
  kartu: {
    backgroundColor: warna.kartu,
    borderRadius: radius.lg,
    padding: jarak.lg,
    marginBottom: jarak.md,
    borderWidth: 1,
    borderColor: warna.garis,
    ...bayangan,
  },
  judulKartu: {
    fontSize: 12,
    fontWeight: "700",
    color: warna.primer,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: jarak.xs,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: warna.teksRedup,
    marginTop: jarak.md,
    marginBottom: jarak.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: warna.garis,
    borderRadius: radius.md,
    paddingHorizontal: jarak.md,
    paddingVertical: 11,
    backgroundColor: "#f8fafc",
    color: warna.teks,
    fontSize: 15,
  },
  inputBesar: { minHeight: 96, textAlignVertical: "top" },
  tombol: {
    backgroundColor: warna.primer,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: jarak.lg,
  },
  tombolTeks: { color: "#fff", fontWeight: "700", fontSize: 16 },
  tombolMati: { opacity: 0.6 },
  tombolSekunder: {
    backgroundColor: warna.primerMuda,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: jarak.sm,
  },
  tombolSekunderTeks: { color: warna.primer, fontWeight: "700", fontSize: 15 },
  error: {
    color: warna.bahaya,
    backgroundColor: warna.bahayaMuda,
    padding: jarak.md,
    borderRadius: radius.md,
    marginTop: jarak.md,
  },
});