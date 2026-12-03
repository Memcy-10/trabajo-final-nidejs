// src/controllers/RedSocialController.js
// Controladores de redes sociales. NO contienen SQL.
const RedSocialService = require('../services/RedSocialService');
const { Validador } = require('../utils/validators');

function idDeRuta(req) {
  const validador = new Validador();
  const id = validador.enteroPositivo(req.params.id, 'id');
  validador.finalizar();
  return id;
}

async function listar(req, res, next) {
  try {
    const datos = await RedSocialService.listar();
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function crear(req, res, next) {
  try {
    const datos = await RedSocialService.crear(req.body || {});
    res.status(201).json(datos);
  } catch (err) {
    next(err);
  }
}

async function actualizar(req, res, next) {
  try {
    const datos = await RedSocialService.actualizar(idDeRuta(req), req.body || {});
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

async function eliminar(req, res, next) {
  try {
    const datos = await RedSocialService.eliminar(idDeRuta(req));
    res.status(200).json(datos);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listar,
  crear,
  actualizar,
  eliminar,
};
