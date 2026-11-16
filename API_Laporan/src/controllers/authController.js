const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbGet } = require('../middlewares_helpers/sqlite3_helpers');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/auth');

const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({
        success: false, message: 'Validasi gagal',
        error: 'Username dan Password diisi bos!',
      });
    }

    const petugas = await dbGet('SELECT * FROM petugas WHERE username = ?', [username]);
    const cocok = petugas && (await bcrypt.compare(password, petugas.password_hash));

    if (!cocok) {
      return res.status(401).json({
        success: false, message: 'Login gagal',
        error: 'Username atau Password salah',
      });
    }

    const token = jwt.sign(
      { id: petugas.id, username: petugas.username, nama: petugas.nama },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        petugas: { id: petugas.id, nama: petugas.nama, username: petugas.username },
      },
    });
  } catch (error) {
    console.error('[login]', error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

module.exports = { login };