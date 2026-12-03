// src/repositories/RedSocialRepository.js
// PATRON REPOSITORY: TODO el SQL de la tabla red_social.
const sql = require('../db/pool');
const RedSocial = require('../models/RedSocial');
const { mapearErrorPostgres } = require('../errors/dbErrors');

async function listarTodos() {
  try {
    const filas = await sql`
      select id, nombre
      from personal_management.red_social
      order by id asc
    `;
    return filas.map(RedSocial.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function obtenerPorId(id) {
  try {
    const filas = await sql`
      select id, nombre
      from personal_management.red_social
      where id = ${id}
      limit 1
    `;
    return filas[0] ? RedSocial.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function crear({ nombre }) {
  try {
    const filas = await sql`
      insert into personal_management.red_social (nombre)
      values (${nombre})
      returning id, nombre
    `;
    return RedSocial.desdeFila(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'INSERT') || err;
  }
}

async function actualizar(id, { nombre }) {
  try {
    const filas = await sql`
      update personal_management.red_social
      set nombre = coalesce(${nombre}, nombre)
      where id = ${id}
      returning id, nombre
    `;
    return filas[0] ? RedSocial.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'UPDATE') || err;
  }
}

async function eliminar(id) {
  try {
    const filas = await sql`
      delete from personal_management.red_social
      where id = ${id}
      returning id
    `;
    return Boolean(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'DELETE') || err;
  }
}

// Cuenta perfiles asociados (para impedir el borrado -> 409).
async function contarPerfiles(redSocialId) {
  try {
    const filas = await sql`
      select count(*)::int as total
      from personal_management.perfil_social
      where red_social_id = ${redSocialId}
    `;
    return filas[0] ? filas[0].total : 0;
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

module.exports = {
  listarTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  contarPerfiles,
};
