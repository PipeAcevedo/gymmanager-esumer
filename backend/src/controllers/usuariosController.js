const pool = require('../db');
const { httpError, requireFields, sendError } = require('./helpers');

async function listUsers(_req, res) {
  try {
    const result = await pool.query(
      'SELECT id, nombre, apellido, email, telefono, rol, estado, creado_en FROM usuarios ORDER BY id'
    );
    res.json(result.rows);
  } catch (error) {
    sendError(res, error);
  }
}

async function createUser(req, res) {
  try {
    requireFields(req.body, ['nombre', 'apellido', 'email']);
    const { nombre, apellido, email, telefono, rol = 'cliente', estado = 'activo' } = req.body;
    const result = await pool.query(
      `INSERT INTO usuarios (nombre, apellido, email, telefono, rol, estado)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, nombre, apellido, email, telefono, rol, estado, creado_en`,
      [nombre, apellido, email, telefono || null, rol, estado]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

async function updateUser(req, res) {
  try {
    const { estado, rol } = req.body;
    if (estado === undefined && rol === undefined) {
      throw httpError(400, 'Indica al menos un campo: estado o rol.');
    }
    const result = await pool.query(
      `UPDATE usuarios
       SET estado = COALESCE($1, estado), rol = COALESCE($2, rol)
       WHERE id = $3
       RETURNING id, nombre, apellido, email, telefono, rol, estado, creado_en`,
      [estado ?? null, rol ?? null, req.params.id]
    );
    if (!result.rowCount) throw httpError(404, 'Usuario no encontrado.');
    res.json(result.rows[0]);
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { createUser, listUsers, updateUser };
