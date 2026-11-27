const pool = require('../db');
const { httpError, requireFields, sendError } = require('./helpers');

async function listAttendance(req, res) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 200);
    const result = await pool.query(
      `SELECT a.id, a.usuario_id, a.fecha_hora, u.nombre, u.apellido, u.email
       FROM asistencias a JOIN usuarios u ON u.id = a.usuario_id
       ORDER BY a.fecha_hora DESC LIMIT $1`,
      [limit]
    );
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function registerAttendance(req, res) {
  try {
    requireFields(req.body, ['usuario_id']);
    const result = await pool.query(
      `INSERT INTO asistencias (usuario_id) VALUES ($1)
       RETURNING id, usuario_id, fecha_hora`,
      [req.body.usuario_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23503') {
      return sendError(res, httpError(404, 'Usuario no encontrado.'));
    }
    sendError(res, error);
  }
}

module.exports = { listAttendance, registerAttendance };
