const pool = require('../db');
const { httpError, requireFields, sendError } = require('./helpers');

async function listMemberships(_req, res) {
  try {
    await pool.query(
      `UPDATE membresias
       SET estado = CASE
         WHEN fecha_fin < CURRENT_DATE THEN 'Vencida'
         WHEN fecha_fin <= CURRENT_DATE + 7 THEN 'Proxima a vencer'
         ELSE 'Activa'
       END
       WHERE estado IS DISTINCT FROM CASE
         WHEN fecha_fin < CURRENT_DATE THEN 'Vencida'
         WHEN fecha_fin <= CURRENT_DATE + 7 THEN 'Proxima a vencer'
         ELSE 'Activa'
       END`
    );
    const result = await pool.query(
      `SELECT m.*, u.nombre, u.apellido, u.email, p.nombre AS plan_nombre
       FROM membresias m
       JOIN usuarios u ON u.id = m.usuario_id
       JOIN planes p ON p.id = m.plan_id
       ORDER BY m.fecha_fin DESC, m.id DESC`
    );
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function assignMembership(req, res) {
  try {
    requireFields(req.body, ['usuario_id', 'plan_id']);
    const { usuario_id, plan_id, fecha_inicio } = req.body;
    const result = await pool.query(
      `WITH asignacion AS (
         SELECT $1::integer AS usuario_id, $2::integer AS plan_id,
                COALESCE($3::date, CURRENT_DATE) AS fecha_inicio,
                p.duracion_dias
         FROM planes p WHERE p.id = $2
       ),
       fechas AS (
         SELECT usuario_id, plan_id, fecha_inicio,
                fecha_inicio + duracion_dias AS fecha_fin
         FROM asignacion
       )
       INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
       SELECT usuario_id, plan_id, fecha_inicio, fecha_fin,
              CASE
                WHEN fecha_fin < CURRENT_DATE THEN 'Vencida'
                WHEN fecha_fin <= CURRENT_DATE + 7 THEN 'Proxima a vencer'
                ELSE 'Activa'
              END
       FROM fechas
       RETURNING *`,
      [usuario_id, plan_id, fecha_inicio || null]
    );
    if (!result.rowCount) throw httpError(404, 'Plan no encontrado.');
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { assignMembership, listMemberships };
