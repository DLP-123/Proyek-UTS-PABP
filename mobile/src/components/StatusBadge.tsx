import { StyleSheet, Text, View } from "react-native";
import type { StatusLaporan } from "../types";

const WARNA: Record<StatusLaporan, { bg: string; text: string }> = {
  Baru: { bg: "#dbeafe", text: "#1d4ed8" },
  Diproses: { bg: "#fef3c7", text: "#b45309" },
  Selesai: { bg: "#dcfce7", text: "#15803d" },
  Ditolak: { bg: "#fee2e2", text: "#b91c1c" },
};

export default function StatusBadge({ status }: { status: StatusLaporan | null }) {
  if (!status) return <Text>-</Text>;
  const w = WARNA[status];
  return (
    <View style={[styles.badge, { backgroundColor: w.bg }]}>
      <Text style={[styles.teks, { color: w.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  teks: { fontSize: 12, fontWeight: "600" },
});