'use strict';

const logger = require('../utils/logger');
const { AppError } = require('./AppError');

/**
 * Middleware 404: ninguna ruta coincidio. Responde con la forma de error
 * estandar { error, detalles }.
 */
function notFoundHandler(req, res, next) {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404, []));
}

/**
 * Manejador central de errores. TODA respuesta de error JSON comparte la
 * forma { error, detalles }. Nunca se filtran stack traces al cliente.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const esAppError = err instanceof AppError;

  // Los errores no operacionales se registran completos internamente.
  if (!esAppError || !err.esOperacional) {
    logger.error('Error no controlado', { mensaje: err.message, stack: err.stack });
  } else {
    logger.warn(`Error controlado (${err.statusCode}): ${err.message}`, {
      detalles: err.detalles
    });
  }

  const statusCode = esAppError && err.statusCode ? err.statusCode : 500;
  const mensaje = esAppError ? err.message : 'Error interno del servidor';
  const detalles = Array.isArray(err.detalles) ? err.detalles : [];

  // Si la respuesta ya empezo (por ejemplo, streaming del PDF), se delega.
  if (res.headersSent) {
    return res.end();
  }

  res.status(statusCode).json({ error: mensaje, detalles });
}

module.exports = { notFoundHandler, errorHandler };
