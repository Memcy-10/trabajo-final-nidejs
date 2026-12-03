// src/controllers/UsuarioController.js
// Controladores de personas: traducen HTTP <-> servicio. NO contienen SQL.
const UsuarioService = require('../services/UsuarioService');
const { Validador } = require('../utils/validators');

// Valida y normaliza el id de la ruta (entero positivo).
function idDeRuta(req) {
  const validador = new Validador();
  const id = validador.enteroPositivo(req.params.id, 'id');
  validador.finalizar();
  return id;
}

async function listar(req, res, next) {
  try {
    const datos = await UsuarioService.listar();
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

// Ruta de detalle masivo (para el servicio de reportes).
async function detalle(req, res, next) {
  try {
    const datos = await UsuarioService.listarDetalle();
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function obtener(req, res, next) {
  try {
    const datos = await UsuarioService.obtener(idDeRuta(req));
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function crear(req, res, next) {
  try {
    const datos = await UsuarioService.crear(req.body || {});
    res.status(201).json(datos);
  } catch (err) {
    next(err);
  }
}

async function actualizar(req, res, next) {
  try {
    const datos = await UsuarioService.actualizar(idDeRuta(req), req.body || {});
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function eliminar(req, res, next) {
  try {
    const datos = await UsuarioService.eliminar(idDeRuta(req));
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listar,
  detalle,
  obtener,
  crear,
  actualizar,
  eliminar,
};
