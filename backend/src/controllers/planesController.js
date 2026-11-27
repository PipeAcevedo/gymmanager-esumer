const pool = require('../db');
const { httpError, requireFields, sendError } = require('./helpers');

async function listPlans(_req, res) {
  try {
    const result = await pool.query('SELECT * FROM planes ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function getPlan(req, res) {
  try {
    const result = await pool.query('SELECT * FROM planes WHERE id = $1', [req.params.id]);
    if (!result.rowCount) throw httpError(404, 'Plan no encontrado.');
    res.json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function createPlan(req, res) {
  try {
    requireFields(req.body, ['nombre', 'precio', 'duracion_dias']);
    const { nombre, descripcion = null, precio, duracion_dias } = req.body;
    const result = await pool.query(
      `INSERT INTO planes (nombre, descripcion, precio, duracion_dias)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [nombre, descripcion, precio, duracion_dias]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function updatePlan(req, res) {
  try {
    requireFields(req.body, ['nombre', 'precio', 'duracion_dias']);
    const { nombre, descripcion = null, precio, duracion_dias } = req.body;
    const result = await pool.query(
      `UPDATE planes SET nombre = $1, descripcion = $2, precio = $3, duracion_dias = $4
       WHERE id = $5 RETURNING *`,
      [nombre, descripcion, precio, duracion_dias, req.params.id]
    );
    if (!result.rowCount) throw httpError(404, 'Plan no encontrado.');
    res.json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function deletePlan(req, res) {
  try {
    const result = await pool.query('DELETE FROM planes WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rowCount) throw httpError(404, 'Plan no encontrado.');
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { createPlan, deletePlan, getPlan, listPlans, updatePlan };
