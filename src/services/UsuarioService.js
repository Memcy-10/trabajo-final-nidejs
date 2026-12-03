// src/services/UsuarioService.js
// Logica de negocio de personas. Orquesta repositorios, valida entrada y
// compone los objetos de salida. NO contiene SQL ni conoce req/res.
const UsuarioRepository = require('../repositories/UsuarioRepository');
const TelefonoRepository = require('../repositories/TelefonoRepository');
const PerfilSocialRepository = require('../repositories/PerfilSocialRepository');
const { Validador } = require('../utils/validators');
const { NotFoundError } = require('../errors/AppError');

// Agrupa una coleccion por usuario_id en un Map.
function agruparPorUsuario(coleccion) {
  const mapa = new Map();
  coleccion.forEach((item) => {
    const id = item.usuarioId;
    if (!mapa.has(id)) {
      mapa.set(id, []);
    }
    mapa.get(id).push(item.toJSON());
  });
  return mapa;
}

// Lista basica: solo personas activas.
async function listar() {
  const usuarios = await UsuarioRepository.listarActivos();
  return usuarios.map((usuario) => usuario.toJSON());
}

// Detalle masivo (para el servicio de reportes): personas activas con sus
// telefonos y perfiles sociales anidados. Evita N+1 con consultas por lote.
async function listarDetalle() {
  const usuarios = await UsuarioRepository.listarActivos();
  const ids = usuarios.map((usuario) => usuario.id);

  const [telefonos, perfiles] = await Promise.all([
    TelefonoRepository.listarPorUsuarios(ids),
    PerfilSocialRepository.listarPorUsuarios(ids),
  ]);

  const telefonosPorUsuario = agruparPorUsuario(telefonos);
  const perfilesPorUsuario = agruparPorUsuario(perfiles);

  return usuarios.map((usuario) => ({
    ...usuario.toJSON(),
    telefonos: telefonosPorUsuario.get(usuario.id) || [],
    perfiles_sociales: perfilesPorUsuario.get(usuario.id) || [],
  }));
}

// Una persona con sus relaciones. 404 si no existe o esta inactiva (estado = 0).
async function obtener(id) {
  const usuario = await UsuarioRepository.obtenerPorId(id);
  if (!usuario || usuario.estado === 0) {
    throw new NotFoundError('Usuario no encontrado', [`No existe un usuario activo con id ${id}`]);
  }

  const [telefonos, perfiles] = await Promise.all([
    TelefonoRepository.listarPorUsuario(id),
    PerfilSocialRepository.listarPorUsuario(id),
  ]);

  return {
    ...usuario.toJSON(),
    telefonos: telefonos.map((telefono) => telefono.toJSON()),
    perfiles_sociales: perfiles.map((perfil) => perfil.toJSON()),
  };
}

// Crea una persona. estado y edad NUNCA se toman del cliente.
async function crear(datos) {
  const validador = new Validador();
  const nombre = validador.texto(datos.nombre, 'nombre', { requerido: true, max: 120 });
  const apellido = validador.texto(datos.apellido, 'apellido', { requerido: true, max: 120 });
  const ciudad = validador.texto(datos.ciudad, 'ciudad', { requerido: true, max: 120 });
  const fechaNacimiento = validador.fechaNacimiento(datos.fecha_nacimiento, 'fecha_nacimiento', {
    requerido: true,
  });
  validador.finalizar();

  const usuario = await UsuarioRepository.crear({ nombre, apellido, fechaNacimiento, ciudad });
  return usuario.toJSON();
}

// Actualiza una persona (campos opcionales). 404 si no existe/no esta activa.
async function actualizar(id, datos) {
  const validador = new Validador();
  const nombre = validador.texto(datos.nombre, 'nombre', { max: 120 });
  const apellido = validador.texto(datos.apellido, 'apellido', { max: 120 });
  const ciudad = validador.texto(datos.ciudad, 'ciudad', { max: 120 });
  const fechaNacimiento = validador.fechaNacimiento(datos.fecha_nacimiento, 'fecha_nacimiento');
  validador.finalizar();

  const usuario = await UsuarioRepository.actualizar(id, {
    nombre,
    apellido,
    fechaNacimiento,
    ciudad,
  });
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', [`No existe un usuario activo con id ${id}`]);
  }
  return usuario.toJSON();
}

// Borrado LOGICO (estado = 0). 404 si no existe o ya estaba inactiva.
async function eliminar(id) {
  const usuario = await UsuarioRepository.eliminarLogico(id);
  if (!usuario) {
    throw new NotFoundError('Usuario no encontrado', [`No existe un usuario activo con id ${id}`]);
  }
  return {
    mensaje: 'Usuario eliminado logicamente',
    usuario: usuario.toJSON(),
  };
}

module.exports = {
  listar,
  listarDetalle,
  obtener,
  crear,
  actualizar,
  eliminar,
};
