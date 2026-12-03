'use strict';

// Clase base de errores de aplicacion.
// Lleva un status HTTP y un arreglo `detalles` que respeta SIEMPRE el contrato
// de error: { "error": "mensaje", "detalles": [] }.
class AppError extends Error {
  constructor(mensaje, status = 500, detalles = []) {
    super(mensaje);
    this.name = this.constructor.name;
    this.status = status;
    this.detalles = Array.isArray(detalles) ? detalles : [detalles];
    this.esOperacional = true;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return { error: this.message, detalles: this.detalles };
  }
}

// 400 - Datos invalidos (campo: motivo).
class ValidationError extends AppError {
  constructor(detalles = ['Solicitud invalida']) {
    super('Datos invalidos', 400, detalles);
  }
}

// 400 generico (operacion no permitida por el estado del recurso).
class BadRequestError extends AppError {
  constructor(mensaje = 'Solicitud invalida', detalles = []) {
    super(mensaje, 400, detalles);
  }
}

// 401 - No autorizado.
class UnauthorizedError extends AppError {
  constructor(mensaje = 'No autorizado', detalles = []) {
    super(mensaje, 401, detalles);
  }
}

// 403 - Prohibido (p.ej. cuenta sin verificar).
class ForbiddenError extends AppError {
  constructor(mensaje = 'Acceso prohibido', detalles = []) {
    super(mensaje, 403, detalles);
  }
}

// 404 - Recurso no encontrado.
class NotFoundError extends AppError {
  constructor(mensaje = 'Recurso no encontrado', detalles = []) {
    super(mensaje, 404, detalles);
  }
}

// 409 - Conflicto (duplicados / estado inconsistente).
class ConflictError extends AppError {
  constructor(mensaje = 'Conflicto', detalles = []) {
    super(mensaje, 409, detalles);
  }
}

// 500 - Error interno (fallo de infraestructura o externo).
class InternalError extends AppError {
  constructor(mensaje = 'Error interno del servidor', detalles = []) {
    super(mensaje, 500, detalles);
  }
}

module.exports = {
  AppError,
  ValidationError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InternalError,
};
