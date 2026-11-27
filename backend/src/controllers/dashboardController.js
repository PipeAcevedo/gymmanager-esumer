const pool = require('../db');
const { sendError } = require('./helpers');

async function getDashboard(_req, res) {
  try {
    const result = await pool.query(
      `SELECT
         (SELECT COUNT(*)::integer FROM usuarios WHERE estado = 'activo') AS usuarios_activos,
         (SELECT COUNT(*)::integer FROM planes) AS planes,
         (SELECT COUNT(*)::integer FROM membresias
          WHERE fecha_fin > CURRENT_DATE + 7) AS membresias_activas,
         (SELECT COUNT(*)::integer FROM membresias
          WHERE fecha_fin >= CURRENT_DATE AND fecha_fin <= CURRENT_DATE + 7) AS membresias_por_vencer,
         (SELECT COUNT(*)::integer FROM asistencias WHERE fecha_hora >= CURRENT_DATE) AS asistencias_hoy,
         COALESCE((
           SELECT json_agg(reciente ORDER BY reciente.fecha_hora DESC)
           FROM (
             SELECT a.id, a.fecha_hora, u.id AS usuario_id, u.nombre, u.apellido
             FROM asistencias a
             JOIN usuarios u ON u.id = a.usuario_id
             ORDER BY a.fecha_hora DESC
             LIMIT 10
           ) reciente
         ), '[]') AS asistencias_recientes`
    );
    res.json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { getDashboard };
