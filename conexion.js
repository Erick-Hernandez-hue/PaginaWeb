// =============================================================
//  conexion.js - Configuración de la conexión a MySQL
// =============================================================
// Lee los datos de conexión desde el archivo .env (o desde las
// variables de entorno del hosting) y crea un "pool" de conexiones.
// Un pool reutiliza conexiones abiertas en lugar de abrir una
// nueva en cada petición, lo que es más rápido y estable.

require('dotenv').config();
const mysql = require('mysql2/promise'); // versión con Promesas -> permite async/await

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'rumbo_viajes',
  waitForConnections: true,
  connectionLimit: 10,
  enableKeepAlive: true,
  // Las bases de datos en la nube (como TiDB Cloud) exigen conexión cifrada (TLS).
  // En tu computadora déjalo en DB_SSL=false; en el hosting ponlo en true.
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
});

// Prueba rápida al arrancar: avisa en consola si la conexión falla
async function probarConexion() {
  try {
    const conn = await pool.getConnection();
    console.log('✔ Conectado a MySQL:', process.env.DB_NAME || 'rumbo_viajes');
    conn.release();
  } catch (error) {
    console.error('✘ No se pudo conectar a MySQL:', error.message);
  }
}

module.exports = { pool, probarConexion };
