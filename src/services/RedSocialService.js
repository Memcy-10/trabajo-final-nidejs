// src/services/RedSocialService.js
// Logica de negocio de redes sociales. Regla: no se elimina una red social
// que tenga perfiles sociales asociados -> 409.
const RedSocialRepository = require('../repositories/RedSocialRepository');
const { Validador } = require('../utils/validators');
const { NotFoundError, ConflictError } = require('../errors/AppError');

async function listar() {
  const redes = await RedSocialRepository.listarTodos();
  return redes.map((red) => red.toJSON());
}

async function crear(datos) {
  const validador = new Validador();
  const nombre = validador.texto(datos.nombre, 'nombre', { requerido: true, max: 80 });
  validador.finalizar();

  const red = await RedSocialRepository.crear({ nombre });
  return red.toJSON();
}

async function actualizar(id, datos) {
  const validador = new Validador();
  const nombre = datos.nombre === undefined
    ? null
    : validador.texto(datos.nombre, 'nombre', { requerido: true, max: 80 });
  validador.finalizar();

  const red = await RedSocialRepository.actualizar(id, { nombre });
  if (!red) {
    throw new NotFoundError('Red social no encontrada', [`No existe una red social con id ${id}`]);
  }
  return red.toJSON();
}

async function eliminar(id) {
  const red = await RedSocialRepository.obtenerPorId(id);
  if (!red) {
    throw new NotFoundError('Red social no encontrada', [`No existe una red social con id ${id}`]);
  }

  // Regla de negocio: no borrar si tiene perfiles sociales asociados.
  const totalPerfiles = await RedSocialRepository.contarPerfiles(id);
  if (totalPerfiles > 0) {
    throw new ConflictError('No se puede eliminar la red social', [
      `La red social tiene ${totalPerfiles} perfil(es) asociado(s)`,
    ]);
  }

  await RedSocialRepository.eliminar(id);
  return { mensaje: 'Red social eliminada', id };
}

module.exports = {
  listar,
  crear,
  actualizar,
  eliminar,
};
