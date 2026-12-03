import { useState } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import BuatLaporanScreen from "./src/screens/BuatLaporanScreen";

type Tab = "buat" | "lacak" | "saya";

export default function App() {
  const [tab, setTab] = useState<Tab>("buat");

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.isi}>
        {tab === "buat" && <BuatLaporanScreen />}
        {tab === "lacak" && <Text style={styles.sementara}>Layar Lacak (segera)</Text>}
        {tab === "saya" && <Text style={styles.sementara}>Laporan Saya (segera)</Text>}
      </View>

      <View style={styles.tabBar}>
        <TabTombol label="Buat" aktif={tab === "buat"} onPress={() => setTab("buat")} />
        <TabTombol label="Lacak" aktif={tab === "lacak"} onPress={() => setTab("lacak")} />
        <TabTombol label="Laporan Saya" aktif={tab === "saya"} onPress={() => setTab("saya")} />
      </View>
    </SafeAreaView>
  );
}

function TabTombol({
  label,
  aktif,
  onPress,
}: {
  label: string;
  aktif: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <Text style={[styles.tabTeks, aktif && styles.tabAktif]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f5f7fb",
    // Di Android, SafeAreaView bawaan tidak memberi jarak dari status bar.
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },
  isi: { flex: 1 },
  sementara: { padding: 16, color: "#64748b" },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  tab: { flex: 1, padding: 14, alignItems: "center" },
  tabTeks: { color: "#64748b", fontWeight: "500" },
  tabAktif: { color: "#4f46e5", fontWeight: "700" },
});