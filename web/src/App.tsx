import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import LaporanList from "./pages/LaporanList";
import LaporanDetail from "./pages/LaporanDetail";
import { getPetugas, getToken, hapusSesi, setOnUnauthorized } from "./api/client";

type Halaman = "ringkasan" | "laporan" | "detail";

function App() {
  // Sudah login kalau di browser ada token tersimpan.
  const [masuk, setMasuk] = useState<boolean>(() => getToken() !== null);
  const [halaman, setHalaman] = useState<Halaman>("ringkasan");
  const [detailId, setDetailId] = useState<number | null>(null);

  // Kalau server menolak token (401), kembali ke layar login.
  useEffect(() => {
    setOnUnauthorized(() => setMasuk(false));
    return () => setOnUnauthorized(null);
  }, []);

  function keluar() {
    hapusSesi();
    setHalaman("ringkasan");
    setMasuk(false);
  }

  if (!masuk) {
    return (
      <div style={{ padding: 16 }}>
        <h1>Sistem Pelaporan Keluhan</h1>
        <LoginPage onSukses={() => setMasuk(true)} />
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <h1>Sistem Pelaporan Keluhan</h1>
      <nav style={{ marginBottom: 16 }}>
        <button onClick={() => setHalaman("ringkasan")}>Ringkasan</button>{" "}
        <button onClick={() => setHalaman("laporan")}>Daftar Laporan</button>{" "}
        <button onClick={keluar}>Keluar ({getPetugas()?.nama ?? "petugas"})</button>
      </nav>

      {halaman === "ringkasan" && <DashboardPage />}
      {halaman === "laporan" && (
        <LaporanList
          onDetail={(id) => {
            setDetailId(id);
            setHalaman("detail");
          }}
        />
      )}
      {halaman === "detail" && detailId !== null && (
        <LaporanDetail id={detailId} onKembali={() => setHalaman("laporan")} />
      )}
    </div>
  );
}

export default App;