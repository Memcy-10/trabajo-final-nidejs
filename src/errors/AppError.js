'use strict';

/**
 * Clase base de errores de la aplicacion. Extiende Error para transportar
 * un codigo de estado HTTP y detalles estructurados que el manejador
 * central expone al cliente con la forma { error, detalles }.
 */
class AppError extends Error {
  /**
   * @param {string} message  Mensaje legible para el cliente.
   * @param {number} statusCode Codigo HTTP a responder.
   * @param {Array}  detalles   Lista de detalles (siempre arreglo).
   */
  constructor(message, statusCode = 500, detalles = []) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.detalles = Array.isArray(detalles) ? detalles : [detalles];
    // Marca errores conocidos/operacionales (no bugs internos).
    this.esOperacional = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error de validacion (entrada invalida del cliente).
 */
class ValidationError extends AppError {
  constructor(message = 'Datos invalidos', detalles = []) {
    super(message, 400, detalles);
  }
}

/**
 * Error de autenticacion / autorizacion.
 */
class UnauthorizedError extends AppError {
  constructor(message = 'No autorizado', detalles = ['Token ausente, invalido o expirado']) {
    super(message, 401, detalles);
  }
}

/**
 * Error al comunicarse con el servicio de gestion (dependencia externa).
 */
class GestionServiceError extends AppError {
  constructor(message = 'Servicio de gestion no disponible', statusCode = 502, detalles = []) {
    super(message, statusCode, detalles);
  }
}

/**
 * Error al generar el PDF interno.
 */
class PdfGenerationError extends AppError {
  constructor(message = 'No fue posible generar el reporte PDF', detalles = []) {
    super(message, 500, detalles);
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  GestionServiceError,
  PdfGenerationError
};
