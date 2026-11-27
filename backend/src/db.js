require('dotenv').config();

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('La variable DATABASE_URL es obligatoria.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.DB_SSL === 'true'
    ? {
        ssl: {
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        },
      }
    : {}),
});

pool.on('error', (error) => {
  console.error('Error inesperado en una conexión inactiva de PostgreSQL:', error);
});

module.exports = pool;
