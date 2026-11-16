if (!process.env.JWT_SECRET) {
  console.warn('⚠️JWT_SECRET belum diatur di .env, silahkan diatur.');
}

module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-hanya-untuk-percobaan',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
};