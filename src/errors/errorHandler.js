// src/errors/errorHandler.js
// Manejador de errores centralizado de Express. Garantiza una forma
// IDENTICA de error en todas las respuestas: { error, detalles: [] }.
const logger = require('../utils/logger');
const AppError = require('./AppError');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Los detalles tecnicos SOLO se registran en el servidor, nunca al cliente.
  logger.error(
    `${req.method} ${req.originalUrl} -> ${err && err.message ? err.message : 'Error desconocido'}`,
    err && err.stack ? err.stack : undefined
  );

  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: err.message,
      detalles: Array.isArray(err.detalles) ? err.detalles : [],
    });
  }

  // JSON mal formado en el cuerpo (body-parser) -> 400 con la misma forma.
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Datos invalidos',
      detalles: ['cuerpo: el JSON enviado no es valido'],
    });
  }

  // Error no controlado: no se filtra stack ni SQL.
  return res.status(500).json({
    error: 'Error interno del servidor',
    detalles: [],
  });
}

module.exports = errorHandler;
