'use strict';

const { NotFoundError } = require('../errors/AppError');

// Middleware 404: cualquier ruta no registrada respeta el contrato de error.
function notFound(req, _res, next) {
  next(
    new NotFoundError('Recurso no encontrado', [
      `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    ])
  );
}

module.exports = { notFound };
