function sendError(res, error) {
  console.error(error);

  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  if (error.code === '23505') {
    return res.status(409).json({ error: 'El recurso ya existe.' });
  }

  if (error.code === '23503') {
    return res.status(409).json({ error: 'El recurso está relacionado con otros registros.' });
  }

  if (error.code === '23514' || error.code === '22P02' || error.code === '22007') {
    return res.status(400).json({ error: 'Los datos enviados no son válidos.' });
  }

  return res.status(500).json({ error: 'Error interno del servidor.' });
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === '');
  if (missing.length) {
    throw httpError(400, `Faltan campos obligatorios: ${missing.join(', ')}.`);
  }
}

module.exports = { httpError, requireFields, sendError };
