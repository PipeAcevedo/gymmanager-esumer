const pool = require('../db');
const { sendError } = require('./helpers');

async function getHealth(_req, res) {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'conectada' });
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { getHealth };
