const pool = require('../db');
const { httpError, requireFields, sendError } = require('./helpers');

async function listRoutines(_req, res) {
  try {
    const result = await pool.query(
      `SELECT r.id, r.usuario_id, r.nombre, r.descripcion, r.creado_en,
              u.nombre AS usuario_nombre, u.apellido AS usuario_apellido,
              COALESCE(
                json_agg(json_build_object(
                  'id', e.id, 'nombre', e.nombre, 'grupo_muscular', e.grupo_muscular,
                  'series', re.series, 'repeticiones', re.repeticiones, 'orden', re.orden
                ) ORDER BY re.orden) FILTER (WHERE e.id IS NOT NULL),
                '[]'
              ) AS ejercicios
       FROM rutinas r
       LEFT JOIN usuarios u ON u.id = r.usuario_id
       LEFT JOIN rutina_ejercicios re ON re.rutina_id = r.id
       LEFT JOIN ejercicios e ON e.id = re.ejercicio_id
       GROUP BY r.id, u.nombre, u.apellido
       ORDER BY r.id`
    );
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function createRoutine(req, res) {
  try {
    requireFields(req.body, ['nombre']);
    const { nombre, descripcion = null, usuario_id = null } = req.body;
    const result = await pool.query(
      `INSERT INTO rutinas (nombre, descripcion, usuario_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [nombre, descripcion, usuario_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function listExercises(_req, res) {
  try {
    const result = await pool.query('SELECT * FROM ejercicios ORDER BY grupo_muscular, nombre');
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function createExercise(req, res) {
  try {
    requireFields(req.body, ['nombre', 'grupo_muscular']);
    const { nombre, grupo_muscular, descripcion = null } = req.body;
    const result = await pool.query(
      `INSERT INTO ejercicios (nombre, grupo_muscular, descripcion)
       VALUES ($1, $2, $3) RETURNING *`,
      [nombre, grupo_muscular, descripcion]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function addExerciseToRoutine(req, res) {
  try {
    requireFields(req.body, ['ejercicio_id']);
    const { ejercicio_id, series = 3, repeticiones = 10, orden = 1 } = req.body;
    const result = await pool.query(
      `INSERT INTO rutina_ejercicios (rutina_id, ejercicio_id, series, repeticiones, orden)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (rutina_id, ejercicio_id)
       DO UPDATE SET series = EXCLUDED.series, repeticiones = EXCLUDED.repeticiones, orden = EXCLUDED.orden
       RETURNING *`,
      [req.params.id, ejercicio_id, series, repeticiones, orden]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = {
  addExerciseToRoutine,
  createExercise,
  createRoutine,
  listExercises,
  listRoutines,
};
