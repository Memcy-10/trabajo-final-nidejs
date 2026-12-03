// src/db/pool.js
// PATRON SINGLETON: se crea una UNICA instancia (cliente postgres) que es
// compartida por todos los repositorios. Al exportar la instancia, Node la
// cachea en require(), garantizando que solo exista una conexion/pool.
//
// `postgres` es "lazy": no abre conexion hasta que se ejecuta la primera
// consulta, por lo que el servidor puede arrancar aunque no haya una
// DATABASE_URL real (el pool solo fallaria al consultar).
const postgres = require('postgres');
require('dotenv').config();

const sql = postgres(process.env.DATABASE_URL, {
  // prepare=false por defecto: seguro para el pooler de Supabase (transaction mode).
  prepare: process.env.DB_PREPARE === 'true',
  ssl: process.env.DB_SSL === 'false' ? false : 'require',
  max: 10,
  idle_timeout: 20,
});

module.exports = sql;
