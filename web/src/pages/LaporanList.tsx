import { useCallback, useEffect, useRef, useState } from "react";
import { getLaporan } from "../api/laporan";
import { DAFTAR_STATUS } from "../types";
import type { Laporan, StatusLaporan } from "../types";
import StatusBadge from "../komponen/StatusBadge";

interface Props {
  onDetail: (id: number) => void;
}

export default function LaporanList({ onDetail }: Props) {
  const [laporan, setLaporan] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<StatusLaporan | "">("");

  const [search, setSearch] = useState("");

  const [searchAktif, setSearchAktif] = useState("");
  const reqId = useRef(0);

  const muat = useCallback(async () => {
    const myId = ++reqId.current;
    try {
      const data = await getLaporan(filter || undefined, searchAktif || undefined);
      if (myId !== reqId.current) return;
      setLaporan(data);
      setError(null);
    } catch (err) {
      if (myId !== reqId.current) return;
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      if (myId === reqId.current) setLoading(false);
    }
  }, [filter, searchAktif]);

  useEffect(() => {
    muat();
  }, [muat]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchAktif(search.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  function ubahFilter(nilai: StatusLaporan | "") {
    setLoading(true);
    setFilter(nilai);
  }

  const kontrolFilter = (
    <div style={{ marginBottom: 12 }}>
      <label>
        Cari laporan:{" "}
        <input
          type="text"
          placeholder="Ketikkan judul atau deskripsi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <label>
        Filter status:{" "}
        <select
          value={filter}
          onChange={(e) => ubahFilter(e.target.value as StatusLaporan | "")}
        >
          <option value="">Semua</option>
          {DAFTAR_STATUS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  if (loading) {
    return (
      <>
        {kontrolFilter}
        <p>Memuat data laporan...</p>
      </>
    );
  }

  if (error) {
    return (
      <>
        {kontrolFilter}
        <p style={{ color: "red" }}>Gagal memuat: {error}</p>
      </>
    );
  }

  if (laporan.length === 0) {
    return (
      <>
        {kontrolFilter}
        <p>
          {searchAktif || filter
            ? "Laporan tidak tepat dengan pencarian atau filter."
            : "Belum ada laporan."}
        </p>
      </>
    );
  }

  return (
    <>
      {kontrolFilter}
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Judul</th>
            <th>Pelapor</th>
            <th>Kategori</th>
            <th>Lokasi</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {laporan.map((l) => (
            <tr key={l.id}>
              <td>{l.id}</td>
              <td>{l.judul}</td>
              <td>{l.is_anonim === 1 ? "Anonim" : (l.pelapor_nama ?? "-")}</td>
              <td>{l.kategori || "-"}</td>
              <td>{l.lokasi || "-"}</td>
              <td><StatusBadge status={l.status} /></td>
              <td>
                <button onClick={() => onDetail(l.id)}>Detail</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}