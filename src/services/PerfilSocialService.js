// src/services/PerfilSocialService.js
// Logica de negocio de perfiles sociales. Regla: una persona no puede tener
// dos perfiles en la misma red social -> 409.
const PerfilSocialRepository = require('../repositories/PerfilSocialRepository');
const { Validador } = require('../utils/validators');
const { NotFoundError, ConflictError } = require('../errors/AppError');

async function listar() {
  const perfiles = await PerfilSocialRepository.listarTodos();
  return perfiles.map((perfil) => perfil.toJSON());
}

async function listarPorUsuario(usuarioId) {
  const perfiles = await PerfilSocialRepository.listarPorUsuario(usuarioId);
  return perfiles.map((perfil) => perfil.toJSON());
}

async function crear(datos) {
  const validador = new Validador();
  const redSocialId = validador.enteroPositivo(datos.red_social_id, 'red_social_id');
  const usuarioId = validador.enteroPositivo(datos.usuario_id, 'usuario_id');
  const urlPerfil = validador.url(datos.url_perfil, 'url_perfil', { requerido: true });
  validador.finalizar();

  // Chequeo de duplicado a nivel de negocio (ademas de la PK compuesta).
  const existente = await PerfilSocialRepository.obtener(redSocialId, usuarioId);
  if (existente) {
    throw new ConflictError('Perfil social duplicado', [
      'La persona ya tiene un perfil en esa red social',
    ]);
  }

  const perfil = await PerfilSocialRepository.crear({ redSocialId, usuarioId, urlPerfil });
  return perfil.toJSON();
}

async function actualizar(redSocialId, usuarioId, datos) {
  const validador = new Validador();
  const urlPerfil = validador.url(datos.url_perfil, 'url_perfil', { requerido: true });
  validador.finalizar();

  const perfil = await PerfilSocialRepository.actualizar(redSocialId, usuarioId, { urlPerfil });
  if (!perfil) {
    throw new NotFoundError('Perfil social no encontrado', [
      `No existe el perfil de la red ${redSocialId} para el usuario ${usuarioId}`,
    ]);
  }
  return perfil.toJSON();
}

async function eliminar(redSocialId, usuarioId) {
  const eliminado = await PerfilSocialRepository.eliminar(redSocialId, usuarioId);
  if (!eliminado) {
    throw new NotFoundError('Perfil social no encontrado', [
      `No existe el perfil de la red ${redSocialId} para el usuario ${usuarioId}`,
    ]);
  }
  return { mensaje: 'Perfil social eliminado', red_social_id: redSocialId, usuario_id: usuarioId };
}

module.exports = {
  listar,
  listarPorUsuario,
  crear,
  actualizar,
  eliminar,
};
