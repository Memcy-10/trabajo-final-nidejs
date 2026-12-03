// src/controllers/PerfilSocialController.js
// Controladores de perfiles sociales. NO contienen SQL.
const PerfilSocialService = require('../services/PerfilSocialService');
const { Validador } = require('../utils/validators');

function dosIdsDeRuta(req) {
  const validador = new Validador();
  const redSocialId = validador.enteroPositivo(req.params.redSocialId, 'redSocialId');
  const usuarioId = validador.enteroPositivo(req.params.usuarioId, 'usuarioId');
  validador.finalizar();
  return { redSocialId, usuarioId };
}

async function listar(req, res, next) {
  try {
    const datos = await PerfilSocialService.listar();
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function listarPorUsuario(req, res, next) {
  try {
    const validador = new Validador();
    const usuarioId = validador.enteroPositivo(req.params.usuarioId, 'usuarioId');
    validador.finalizar();
    const datos = await PerfilSocialService.listarPorUsuario(usuarioId);
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function crear(req, res, next) {
  try {
    const datos = await PerfilSocialService.crear(req.body || {});
    res.status(201).json(datos);
  } catch (err) {
    next(err);
  }
}

async function actualizar(req, res, next) {
  try {
    const { redSocialId, usuarioId } = dosIdsDeRuta(req);
    const datos = await PerfilSocialService.actualizar(redSocialId, usuarioId, req.body || {});
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function eliminar(req, res, next) {
  try {
    const { redSocialId, usuarioId } = dosIdsDeRuta(req);
    const datos = await PerfilSocialService.eliminar(redSocialId, usuarioId);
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
