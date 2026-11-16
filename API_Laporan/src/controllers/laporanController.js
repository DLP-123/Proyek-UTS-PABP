const laporanModel = require('../models/laporanModel');
const pelaporModel = require('../models/pelaporModel');
const penangananModel = require('../models/penangananModel');

const STATUS_VALID = ['Baru', 'Diproses', 'Selesai', 'Ditolak'];

const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

const getAllLaporan = async (req, res) => {
  try {
    const data = await laporanModel.findAllLaporan(req.query.status, req.query.search);
    success(res, 200, 'Berhasil mengambil semua laporan', data);
  } catch (error) {
    console.error('[getAllLaporan]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const getLaporanById = async (req, res) => {
  try {
    const data = await laporanModel.findLaporanById(req.params.id);
    if (!data) return fail(res, 404, 'Laporan tidak ditemukan');
    success(res, 200, 'Berhasil mengambil laporan', data);
  } catch (error) {
    console.error('[getLaporanById]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const createLaporan = async (req, res) => {
  try {
    const { judul, anonim, nama, email, telepon } = req.body || {};

    if (!judul || judul.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'Judul wajib diisi');
    }

    const isAnonim = anonim === true || anonim === 'true' || anonim === 1;
    let pelaporId = null;

    if (!isAnonim) {
      if (!nama || nama.trim() === '') {
        return fail(
          res, 400, 'Validasi gagal',
          'Nama wajib diisi untuk laporan teridentifikasi'
        );
      }
      const pelapor = await pelaporModel.createPelapor({
        nama: nama.trim(), email, telepon,
      });
      pelaporId = pelapor.id;
    }

    const created = await laporanModel.createLaporan({
      ...req.body,
      judul: judul.trim(),
      pelapor_id: pelaporId,
      is_anonim: isAnonim,
    });

    success(res, 201, 'Laporan berhasil dibuat', created);
  } catch (error) {
    console.error('[createLaporan]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const deleteLaporan = async (req, res) => {
  try {
    const deleted = await laporanModel.deleteLaporan(req.params.id);
    if (!deleted) return fail(res, 404, 'Laporan tidak ditemukan');
    success(res, 200, 'Laporan berhasil dihapus');
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return fail(
        res, 409, 'Tidak bisa dihapus',
        'Laporan masih memiliki data terkait'
      );
    }
    console.error('[deleteLaporan]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const updateLaporan = async (req, res) => {
  try {
    const { status } = req.body;
    if (status !== undefined && !STATUS_VALID.includes(status)) {
      return fail(
        res, 400, 'Validasi gagal',
        `status harus salah satu dari: ${STATUS_VALID.join(', ')}`
      );
    }
    const updated = await laporanModel.updateLaporan(req.params.id, req.body);
    if (!updated) return fail(res, 404, 'Laporan tidak ditemukan');
    success(res, 200, 'Laporan berhasil diupdate', updated);
  } catch (error) {
    console.error('[updateLaporan]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const lacakLaporan = async (req, res) => {
  try {
    const kode = String(req.params.kode).toUpperCase();
    const laporan = await laporanModel.findLaporanByKode(kode);
    if (!laporan) return fail(res, 404, 'Kode pelacakan tidak ditemukan');

    const riwayat = await penangananModel.findPenangananByLaporanId(laporan.id);

    success(res, 200, 'Berhasil melacak laporan', {
      kode_pelacakan: laporan.kode_pelacakan,
      judul: laporan.judul,
      kategori: laporan.kategori,
      lokasi: laporan.lokasi,
      status: laporan.status,
      created_at: laporan.created_at,
      updated_at: laporan.updated_at,
      riwayat: riwayat.map((r) => ({
        catatan: r.catatan,
        status_baru: r.status_baru,
        created_at: r.created_at,
      })),
    });
  } catch (error) {
    console.error('[lacakLaporan]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

const getStatistik = async (req, res) => {
  try {
    const data = await laporanModel.hitungStatistik();
    success(res, 200, 'Berhasil mengambil statistik laporan', data);
  } catch (error) {
    console.error('[getStatistik]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

module.exports = {
  lacakLaporan,
  getStatistik,
  getAllLaporan,
  getLaporanById,
  createLaporan,
  updateLaporan,
  deleteLaporan,
};