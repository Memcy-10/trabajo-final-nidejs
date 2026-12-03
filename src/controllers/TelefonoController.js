// src/controllers/TelefonoController.js
// Controladores de telefonos. NO contienen SQL.
const TelefonoService = require('../services/TelefonoService');
const { Validador } = require('../utils/validators');

function idDeRuta(req, campo = 'id', parametro = 'id') {
  const validador = new Validador();
  const valor = validador.enteroPositivo(req.params[parametro], campo);
  validador.finalizar();
  return valor;
}

async function listar(req, res, next) {
  try {
    const datos = await TelefonoService.listar();
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function listarPorUsuario(req, res, next) {
  try {
    const usuarioId = idDeRuta(req, 'usuarioId', 'usuarioId');
    const datos = await TelefonoService.listarPorUsuario(usuarioId);
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function crear(req, res, next) {
  try {
    const datos = await TelefonoService.crear(req.body || {});
    res.status(201).json(datos);
  } catch (err) {
    next(err);
  }
}

async function actualizar(req, res, next) {
  try {
    const datos = await TelefonoService.actualizar(idDeRuta(req), req.body || {});
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function eliminar(req, res, next) {
  try {
    const datos = await TelefonoService.eliminar(idDeRuta(req));
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listar,
  listarPorUsuario,
  crear,
  actualizar,
  eliminar,
};
