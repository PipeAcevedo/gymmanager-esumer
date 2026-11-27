require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

app.use('/api/health', require('./routes/health'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/planes', require('./routes/planes'));
app.use('/api/membresias', require('./routes/membresias'));
app.use('/api/rutinas', require('./routes/rutinas'));
app.use('/api/asistencias', require('./routes/asistencias'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'El cuerpo JSON no es válido.' });
  }
  res.status(500).json({ error: 'Error interno del servidor.' });
});

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`GymManager API escuchando en el puerto ${port}.`);
  });

  async function shutdown() {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = app;
