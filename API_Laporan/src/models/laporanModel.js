const crypto = require('crypto');
const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

const SELECT_LAPORAN = `
  SELECT l.*,
         p.nama    AS pelapor_nama,
         p.email   AS pelapor_email,
         p.telepon AS pelapor_telepon
  FROM laporan l
  LEFT JOIN pelapor p ON p.id = l.pelapor_id
`;

const KARAKTER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 karakter
const buatKode = () => {
  let kode = '';
  for (const b of crypto.randomBytes(6)) kode += KARAKTER[b % KARAKTER.length];
  return `LPR-${kode}`;
};

const findAllLaporan = async (status, search) => {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('l.status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(l.judul LIKE ? OR l.deskripsi LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  let query = SELECT_LAPORAN;
  if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY l.id DESC';

  return await dbAll(query, params);
};

const findLaporanById = async (id) => {
  return await dbGet(SELECT_LAPORAN + ' WHERE l.id = ?', [id]);
};

const findLaporanByKode = async (kode) => {
  return await dbGet(SELECT_LAPORAN + ' WHERE l.kode_pelacakan = ?', [kode]);
};

const createLaporan = async (body) => {

  for (let i = 0; i < 5; i++) {
    try {
      const { lastID } = await dbRun(
        `INSERT INTO laporan
           (pelapor_id, is_anonim, kode_pelacakan, judul, deskripsi, kategori, lokasi)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          body.pelapor_id ?? null,
          body.is_anonim ? 1 : 0,
          buatKode(),
          body.judul,
          body.deskripsi ?? null,
          body.kategori ?? null,
          body.lokasi ?? null,
        ]
      );
      return await findLaporanById(lastID);
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT' && i < 4) continue;
      throw err;
    }
  }
};

const updateLaporan = async (id, body) => {
  const existing = await findLaporanById(id);
  if (!existing) return null;

  await dbRun(
    `UPDATE laporan
     SET judul = ?, deskripsi = ?, kategori = ?, lokasi = ?,
         status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      body.judul ?? existing.judul,
      body.deskripsi ?? existing.deskripsi,
      body.kategori ?? existing.kategori,
      body.lokasi ?? existing.lokasi,
      body.status ?? existing.status,
      id,
    ]
  );
  return await findLaporanById(id);
};

const deleteLaporan = async (id) => {
  const { changes } = await dbRun('DELETE FROM laporan WHERE id = ?', [id]);
  return changes > 0;
};

const hitungStatistik = async () => {
  const rows = await dbAll(
    'SELECT status, COUNT(*) AS jumlah FROM laporan GROUP BY status'
  );
  const hasil = { total: 0, Baru: 0, Diproses: 0, Selesai: 0, Ditolak: 0 };
  for (const r of rows) {
    if (r.status in hasil) hasil[r.status] = r.jumlah;
    hasil.total += r.jumlah;
  }
  return hasil;
};

module.exports = {
  findAllLaporan,
  findLaporanById,
  findLaporanByKode,
  createLaporan,
  updateLaporan,
  deleteLaporan,
  hitungStatistik,
};