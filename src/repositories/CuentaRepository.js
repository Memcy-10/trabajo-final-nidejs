'use strict';

const sql = require('../db/pool');
const Cuenta = require('../models/Cuenta');

// ============================================================================
// PATRON: REPOSITORY
// Archivo: src/repositories/CuentaRepository.js
// Problema que resuelve: aislar TODO el SQL de cuentas en un unico lugar, de
// modo que los servicios no conozcan tablas ni columnas. El resto del codigo
// trabaja con instancias del modelo Cuenta. SQL SIEMPRE parametrizado con el
// template tag de `postgres` (nunca concatenacion).
// ============================================================================
class CuentaRepository {
  async crear({ correo, nombre, passwordHash, passwordSalt, verificada = false }) {
    const filas = await sql`
      INSERT INTO authentication.cuenta
        (correo, nombre, password_hash, password_salt, verificada)
      VALUES
        (${correo}, ${nombre}, ${passwordHash}, ${passwordSalt}, ${verificada})
      RETURNING id, correo, nombre, password_hash, password_salt, verificada, creado_en
    `;
    return Cuenta.desdeFila(filas[0]);
  }

  async buscarPorCorreo(correo) {
    const filas = await sql`
      SELECT id, correo, nombre, password_hash, password_salt, verificada, creado_en
      FROM authentication.cuenta
      WHERE correo = ${correo}
      LIMIT 1
    `;
    return Cuenta.desdeFila(filas[0]);
  }

  async buscarPorId(id) {
    const filas = await sql`
      SELECT id, correo, nombre, password_hash, password_salt, verificada, creado_en
      FROM authentication.cuenta
      WHERE id = ${id}
      LIMIT 1
    `;
    return Cuenta.desdeFila(filas[0]);
  }

  async marcarVerificada(id) {
    const filas = await sql`
      UPDATE authentication.cuenta
      SET verificada = true
      WHERE id = ${id}
      RETURNING id, correo, nombre, password_hash, password_salt, verificada, creado_en
    `;
    return Cuenta.desdeFila(filas[0]);
  }

  async actualizarPassword(id, passwordHash, passwordSalt) {
    const filas = await sql`
      UPDATE authentication.cuenta
      SET password_hash = ${passwordHash}, password_salt = ${passwordSalt}
      WHERE id = ${id}
      RETURNING id, correo, nombre, password_hash, password_salt, verificada, creado_en
    `;
    return Cuenta.desdeFila(filas[0]);
  }

  // Al vincular un OAuth a una cuenta no verificada, se anula la contrasena.
  async anularPassword(id) {
    const filas = await sql`
      UPDATE authentication.cuenta
      SET password_hash = NULL, password_salt = NULL
      WHERE id = ${id}
      RETURNING id, correo, nombre, password_hash, password_salt, verificada, creado_en
    `;
    return Cuenta.desdeFila(filas[0]);
  }
}

module.exports = new CuentaRepository();
