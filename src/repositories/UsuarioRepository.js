// src/repositories/UsuarioRepository.js
// PATRON REPOSITORY: aqui vive TODO el SQL de la tabla usuario.
// Se usan consultas PARAMETRIZADAS con la plantilla sql`...` (nunca se
// concatena texto). Cada fila se mapea explicitamente a un modelo Usuario.
const sql = require('../db/pool');
const Usuario = require('../models/Usuario');
const { mapearErrorPostgres } = require('../errors/dbErrors');

// Lista SOLO personas activas (estado = 1).
async function listarActivos() {
  try {
    const filas = await sql`
      select id, nombre, apellido, fecha_nacimiento, ciudad, estado
      from personal_management.usuario
      where estado = 1
      order by id asc
    `;
    return filas.map(Usuario.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

// Obtiene una persona por id (incluye inactivas; el estado lo evalua el servicio).
async function obtenerPorId(id) {
  try {
    const filas = await sql`
      select id, nombre, apellido, fecha_nacimiento, ciudad, estado
      from personal_management.usuario
      where id = ${id}
      limit 1
    `;
    return filas[0] ? Usuario.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

// Crea una persona. estado SIEMPRE es 1 (nunca viene del cliente).
async function crear({ nombre, apellido, fechaNacimiento, ciudad }) {
  try {
    const filas = await sql`
      insert into personal_management.usuario (nombre, apellido, fecha_nacimiento, ciudad, estado)
      values (${nombre}, ${apellido}, ${fechaNacimiento}, ${ciudad}, 1)
      returning id, nombre, apellido, fecha_nacimiento, ciudad, estado
    `;
    return Usuario.desdeFila(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'INSERT') || err;
  }
}

// Actualiza parcialmente (coalesce conserva el valor previo si el campo es null).
// Solo afecta personas activas.
async function actualizar(id, { nombre, apellido, fechaNacimiento, ciudad }) {
  try {
    const filas = await sql`
      update personal_management.usuario
      set nombre = coalesce(${nombre}, nombre),
          apellido = coalesce(${apellido}, apellido),
          fecha_nacimiento = coalesce(${fechaNacimiento}, fecha_nacimiento),
          ciudad = coalesce(${ciudad}, ciudad)
      where id = ${id} and estado = 1
      returning id, nombre, apellido, fecha_nacimiento, ciudad, estado
    `;
    return filas[0] ? Usuario.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'UPDATE') || err;
  }
}

// Borrado LOGICO: estado = 0. Devuelve null si no existe o ya estaba inactiva.
async function eliminarLogico(id) {
  try {
    const filas = await sql`
      update personal_management.usuario
      set estado = 0
      where id = ${id} and estado = 1
      returning id, nombre, apellido, fecha_nacimiento, ciudad, estado
    `;
    return filas[0] ? Usuario.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'DELETE') || err;
  }
}

module.exports = {
  listarActivos,
  obtenerPorId,
  crear,
  actualizar,
  eliminarLogico,
};
