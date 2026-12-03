// src/services/TelefonoService.js
// Logica de negocio de telefonos.
const TelefonoRepository = require('../repositories/TelefonoRepository');
const { Validador } = require('../utils/validators');
const { NotFoundError } = require('../errors/AppError');

async function listar() {
  const telefonos = await TelefonoRepository.listarTodos();
  return telefonos.map((telefono) => telefono.toJSON());
}

async function listarPorUsuario(usuarioId) {
  const telefonos = await TelefonoRepository.listarPorUsuario(usuarioId);
  return telefonos.map((telefono) => telefono.toJSON());
}

async function crear(datos) {
  const validador = new Validador();
  const usuarioId = validador.enteroPositivo(datos.usuario_id, 'usuario_id');
  const numero = validador.telefonoNumero(datos.numero, 'numero');
  const tipo = validador.telefonoTipo(datos.tipo, 'tipo');
  const activo = validador.booleano(datos.activo, 'activo', { porDefecto: true });
  validador.finalizar();

  const telefono = await TelefonoRepository.crear({ usuarioId, numero, tipo, activo });
  return telefono.toJSON();
}

async function actualizar(id, datos) {
  const validador = new Validador();
  // Todos los campos son opcionales en la actualizacion.
  const usuarioId = datos.usuario_id === undefined
    ? null
    : validador.enteroPositivo(datos.usuario_id, 'usuario_id');
  const numero = datos.numero === undefined ? null : validador.telefonoNumero(datos.numero, 'numero');
  const tipo = datos.tipo === undefined ? null : validador.telefonoTipo(datos.tipo, 'tipo');
  const activo = datos.activo === undefined ? null : validador.booleano(datos.activo, 'activo');
  validador.finalizar();

  const telefono = await TelefonoRepository.actualizar(id, { usuarioId, numero, tipo, activo });
  if (!telefono) {
    throw new NotFoundError('Telefono no encontrado', [`No existe un telefono con id ${id}`]);
  }
  return telefono.toJSON();
}

async function eliminar(id) {
  const eliminado = await TelefonoRepository.eliminar(id);
  if (!eliminado) {
    throw new NotFoundError('Telefono no encontrado', [`No existe un telefono con id ${id}`]);
  }
  return { mensaje: 'Telefono eliminado', id };
}

module.exports = {
  listar,
  listarPorUsuario,
  crear,
  actualizar,
  eliminar,
};
