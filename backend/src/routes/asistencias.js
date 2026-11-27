const express = require('express');
const { listAttendance, registerAttendance } = require('../controllers/asistenciasController');

const router = express.Router();
router.route('/').get(listAttendance).post(registerAttendance);

module.exports = router;
