import { useEffect, useState } from "react";
import { getStatistik } from "../api/laporan";
import { DAFTAR_STATUS } from "../types";
import type { StatistikLaporan } from "../types";

export default function DashboardPage() {
  const [stat, setStat] = useState<StatistikLaporan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;

    async function muat() {
      try {
        const data = await getStatistik();
        if (!batal) setStat(data);
      } catch (err) {
        if (!batal) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
        }
      } finally {
        if (!batal) setLoading(false);
      }
    }

    muat();
    return () => {
      batal = true;
    };
  }, []);

  if (loading) return <p>Memuat ringkasan...</p>;
  if (error || !stat) {
    return <p style={{ color: "red" }}>Gagal memuat: {error ?? "Data kosong."}</p>;
  }

  return (
    <div>
      <h2>Ringkasan Laporan</h2>
      <div className="kartu-grid">
        <div className="kartu">
          <div className="kartu-angka">{stat.total}</div>
          <div className="kartu-label">Total Laporan</div>
        </div>
        {DAFTAR_STATUS.map((s) => (
          <div className="kartu" key={s}>
            <div className="kartu-angka">{stat[s]}</div>
            <div className="kartu-label">{s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}