// src/errors/AppError.js
// Jerarquia de errores de aplicacion. Todos extienden AppError, que lleva
// un status HTTP. El errorHandler central usa ese status para responder.

class AppError extends Error {
  constructor(mensaje, status = 500, detalles = []) {
    super(mensaje);
    this.name = this.constructor.name;
    this.status = status;
    // `detalles` SIEMPRE es un arreglo.
    this.detalles = Array.isArray(detalles) ? detalles : [detalles];
    this.esOperacional = true;
  }
}

// 400 - datos invalidos. detalles incluye el(los) campo(s) que fallo(aron).
class ValidationError extends AppError {
  constructor(detalles = [], mensaje = 'Datos invalidos') {
    super(mensaje, 400, detalles);
  }
}

// 401 - autenticacion.
class UnauthorizedError extends AppError {
  constructor(mensaje = 'No autorizado', detalles = ['Token ausente, invalido o expirado']) {
    super(mensaje, 401, detalles);
  }
}

// 404 - recurso inexistente.
class NotFoundError extends AppError {
  constructor(mensaje = 'Recurso no encontrado', detalles = ['El recurso solicitado no existe']) {
    super(mensaje, 404, detalles);
  }
}

// 409 - conflicto (duplicados, integridad referencial en DELETE, etc.).
class ConflictError extends AppError {
  constructor(mensaje = 'Conflicto', detalles = ['La operacion genera un conflicto con datos existentes']) {
    super(mensaje, 409, detalles);
  }
}

module.exports = AppError;
module.exports.AppError = AppError;
module.exports.ValidationError = ValidationError;
module.exports.UnauthorizedError = UnauthorizedError;
module.exports.NotFoundError = NotFoundError;
module.exports.ConflictError = ConflictError;
