'use strict';

const logger = require('../utils/logger');
const { AppError } = require('./AppError');

// Mapea errores nativos del driver `postgres` a errores de aplicacion.
//   23505 (unique_violation) -> 409
//   23503 (foreign_key_violation) -> 400 en INSERT/UPDATE, 409 en DELETE
function mapearErrorPostgres(err) {
  const codigo = err && err.code;
  if (codigo === '23505') {
    return new AppError('El recurso ya existe', 409, ['violacion de unicidad']);
  }
  if (codigo === '23503') {
    const operacion = String(err.message || '').toUpperCase();
    if (operacion.includes('DELETE')) {
      return new AppError('No se puede eliminar: existen referencias', 409, [
        'violacion de clave foranea',
      ]);
    }
    return new AppError('Referencia invalida', 400, [
      'violacion de clave foranea',
    ]);
  }
  return null;
}

// Middleware de error centralizado. Garantiza el MISMO contrato JSON:
// { "error": "mensaje", "detalles": [] }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  let error = err;

  if (!(error instanceof AppError)) {
    const mapeado = error instanceof Error ? mapearErrorPostgres(error) : null;
    if (mapeado) {
      error = mapeado;
    } else {
      // Error no controlado: se registra completo pero NO se filtra al cliente.
      logger.error('Error no controlado', err);
      error = new AppError('Error interno del servidor', 500, []);
    }
  } else if (error.status >= 500) {
    logger.error(error.message, error);
  }

  return res.status(error.status || 500).json({
    error: error.message,
    detalles: Array.isArray(error.detalles) ? error.detalles : [],
  });
}

module.exports = { errorHandler, mapearErrorPostgres };
