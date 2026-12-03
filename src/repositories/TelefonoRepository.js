// src/repositories/TelefonoRepository.js
// PATRON REPOSITORY: TODO el SQL de la tabla telefono (consultas parametrizadas).
const sql = require('../db/pool');
const Telefono = require('../models/Telefono');
const { mapearErrorPostgres } = require('../errors/dbErrors');

async function listarTodos() {
  try {
    const filas = await sql`
      select id, usuario_id, numero, tipo, activo
      from personal_management.telefono
      order by id asc
    `;
    return filas.map(Telefono.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function listarPorUsuario(usuarioId) {
  try {
    const filas = await sql`
      select id, usuario_id, numero, tipo, activo
      from personal_management.telefono
      where usuario_id = ${usuarioId}
      order by id asc
    `;
    return filas.map(Telefono.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

// Devuelve los telefonos de varios usuarios (para el detalle masivo).
// Usa el helper sql(...) para expandir el arreglo de ids de forma parametrizada.
async function listarPorUsuarios(ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return [];
  }
  try {
    const filas = await sql`
      select id, usuario_id, numero, tipo, activo
      from personal_management.telefono
      where usuario_id in ${sql(ids)}
      order by id asc
    `;
    return filas.map(Telefono.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function obtenerPorId(id) {
  try {
    const filas = await sql`
      select id, usuario_id, numero, tipo, activo
      from personal_management.telefono
      where id = ${id}
      limit 1
    `;
    return filas[0] ? Telefono.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function crear({ usuarioId, numero, tipo, activo }) {
  try {
    const filas = await sql`
      insert into personal_management.telefono (usuario_id, numero, tipo, activo)
      values (${usuarioId}, ${numero}, ${tipo}, ${activo})
      returning id, usuario_id, numero, tipo, activo
    `;
    return Telefono.desdeFila(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'INSERT') || err;
  }
}

async function actualizar(id, { usuarioId, numero, tipo, activo }) {
  try {
    const filas = await sql`
      update personal_management.telefono
      set usuario_id = coalesce(${usuarioId}, usuario_id),
          numero = coalesce(${numero}, numero),
          tipo = coalesce(${tipo}, tipo),
          activo = coalesce(${activo}, activo)
      where id = ${id}
      returning id, usuario_id, numero, tipo, activo
    `;
    return filas[0] ? Telefono.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'UPDATE') || err;
  }
}

async function eliminar(id) {
  try {
    const filas = await sql`
      delete from personal_management.telefono
      where id = ${id}
      returning id
    `;
    return Boolean(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'DELETE') || err;
  }
}

module.exports = {
  listarTodos,
  listarPorUsuario,
  listarPorUsuarios,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
};
