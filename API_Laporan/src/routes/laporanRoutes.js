const express = require('express');
const router = express.Router();
const laporanController = require('../controllers/laporanController');
const penangananController = require('../controllers/penangananController');
const { verifyToken } = require('../middlewares_helpers/authMiddleware');

router.post('/',              laporanController.createLaporan);
router.get('/lacak/:kode',    laporanController.lacakLaporan);

router.get('/statistik',      verifyToken, laporanController.getStatistik);
router.get('/',               verifyToken, laporanController.getAllLaporan);
router.get('/:id',            verifyToken, laporanController.getLaporanById);
router.get('/:id/penanganan', verifyToken, penangananController.getPenangananByLaporan);
router.put('/:id',            verifyToken, laporanController.updateLaporan);
router.delete('/:id',         verifyToken, laporanController.deleteLaporan);

module.exports = router;