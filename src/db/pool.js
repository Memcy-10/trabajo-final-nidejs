'use strict';

// ============================================================================
// PATRON: SINGLETON
// Archivo: src/db/pool.js
// Problema que resuelve: abrir una conexion por peticion agota el pooler
// (Supabase) y es costoso. Aqui se crea UNA sola instancia `sql` compartida por
// todos los repositorios del proceso (Node cachea este modulo).
// ADEMAS: el cliente postgres es "lazy"; no intenta conectar hasta la primera
// consulta, por lo que el servidor puede arrancar sin una base de datos real.
// ============================================================================

const postgres = require('postgres');
const env = require('../config/env');

const sql = postgres(process.env.DATABASE_URL, {
  // Supabase pooler en modo transaccion no soporta prepared statements.
  prepare: process.env.DB_PREPARE === 'true',
  ssl: process.env.DB_SSL === 'false' ? false : 'require',
  max: 10,
  idle_timeout: 20,
});
// NOTA: las tablas viven en el schema "authentication"; los repositorios
// cualifican el nombre (authentication.cuenta, ...) para no depender de un
// search_path que el pooler en modo transaccion no garantiza.

module.exports = sql;
