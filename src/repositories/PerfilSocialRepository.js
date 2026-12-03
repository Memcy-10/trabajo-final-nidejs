// src/repositories/PerfilSocialRepository.js
// PATRON REPOSITORY: TODO el SQL de la tabla perfil_social (PK compuesta).
const sql = require('../db/pool');
const PerfilSocial = require('../models/PerfilSocial');
const { mapearErrorPostgres } = require('../errors/dbErrors');

async function listarTodos() {
  try {
    const filas = await sql`
      select red_social_id, usuario_id, url_perfil
      from personal_management.perfil_social
      order by usuario_id asc, red_social_id asc
    `;
    return filas.map(PerfilSocial.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function listarPorUsuario(usuarioId) {
  try {
    const filas = await sql`
      select red_social_id, usuario_id, url_perfil
      from personal_management.perfil_social
      where usuario_id = ${usuarioId}
      order by red_social_id asc
    `;
    return filas.map(PerfilSocial.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

// Perfiles de varios usuarios (para el detalle masivo).
async function listarPorUsuarios(ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return [];
  }
  try {
    const filas = await sql`
      select red_social_id, usuario_id, url_perfil
      from personal_management.perfil_social
      where usuario_id in ${sql(ids)}
      order by usuario_id asc, red_social_id asc
    `;
    return filas.map(PerfilSocial.desdeFila);
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function obtener(redSocialId, usuarioId) {
  try {
    const filas = await sql`
      select red_social_id, usuario_id, url_perfil
      from personal_management.perfil_social
      where red_social_id = ${redSocialId} and usuario_id = ${usuarioId}
      limit 1
    `;
    return filas[0] ? PerfilSocial.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'SELECT') || err;
  }
}

async function crear({ redSocialId, usuarioId, urlPerfil }) {
  try {
    const filas = await sql`
      insert into personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
      values (${redSocialId}, ${usuarioId}, ${urlPerfil})
      returning red_social_id, usuario_id, url_perfil
    `;
    return PerfilSocial.desdeFila(filas[0]);
  } catch (err) {
    throw mapearErrorPostgres(err, 'INSERT') || err;
  }
}

async function actualizar(redSocialId, usuarioId, { urlPerfil }) {
  try {
    const filas = await sql`
      update personal_management.perfil_social
      set url_perfil = coalesce(${urlPerfil}, url_perfil)
      where red_social_id = ${redSocialId} and usuario_id = ${usuarioId}
      returning red_social_id, usuario_id, url_perfil
    `;
    return filas[0] ? PerfilSocial.desdeFila(filas[0]) : null;
  } catch (err) {
    throw mapearErrorPostgres(err, 'UPDATE') || err;
  }
}

async function eliminar(redSocialId, usuarioId) {
  try {
    const filas = await sql`
      delete from personal_management.perfil_social
      where red_social_id = ${redSocialId} and usuario_id = ${usuarioId}
      returning red_social_id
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
  obtener,
  crear,
  actualizar,
  eliminar,
};
