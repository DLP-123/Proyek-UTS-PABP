const bcrypt = require('bcryptjs');
const { dbGet, dbRun } = require('../middlewares_helpers/sqlite3_helpers');

const seedPetugas = async () => {
  const ada = await dbGet('SELECT id FROM petugas LIMIT 1');
  if (ada) return;

  const hash = await bcrypt.hash('admin123', 10);
  await dbRun(
    'INSERT INTO petugas (nama, username, password_hash) VALUES (?, ?, ?)',
    ['Petugas Admin', 'admin', hash]
  );
  console.log('👤 Akun petugas contoh dibuat: admin / admin123');
};

module.exports = { seedPetugas };