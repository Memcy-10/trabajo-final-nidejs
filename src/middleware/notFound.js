'use strict';

const { AppError } = require('../errors/AppError');

/**
 * Middleware 404 reutilizable: se registra como ultimo "use" antes del
 * manejador de errores y delega un AppError 404 con la forma { error, detalles }.
 */
function notFound(req, res, next) {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404, []));
}

module.exports = notFound;
