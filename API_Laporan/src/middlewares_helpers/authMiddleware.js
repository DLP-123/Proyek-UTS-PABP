const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/auth');

const verifyToken = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [skema, token] = header.split(' ');

  if (skema !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false, message: 'Autentikasi diperlukan',
      error: 'Token tidak ditemukan. Login dulu.',
    });
  }

  try {
    req.petugas = jwt.verify(token, JWT_SECRET); // { id, username, nama }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false, message: 'Autentikasi gagal',
      error: 'Token tidak valid atau sudah kedaluwarsa',
    });
  }
};

module.exports = { verifyToken };