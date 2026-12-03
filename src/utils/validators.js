'use strict';

const { ValidationError } = require('../errors/AppError');

// Validaciones de entrada. Cada funcion devuelve el valor normalizado o lanza
// ValidationError con detalles en formato "campo: motivo".
// El controlador las usa ANTES de tocar la capa de servicios.

const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarCorreo(correo) {
  if (typeof correo !== 'string' || correo.trim() === '') {
    throw new ValidationError(['correo: es obligatorio']);
  }
  const normalizado = correo.trim().toLowerCase();
  if (normalizado.length > 255) {
    throw new ValidationError(['correo: maximo 255 caracteres']);
  }
  if (!RE_CORREO.test(normalizado)) {
    throw new ValidationError(['correo: formato invalido']);
  }
  return normalizado;
}

function validarPassword(password) {
  if (typeof password !== 'string' || password === '') {
    throw new ValidationError(['password: es obligatorio']);
  }
  const fallos = [];
  if (password.length < 8) fallos.push('password: minimo 8 caracteres');
  if (!/[A-Z]/.test(password)) fallos.push('password: al menos una mayuscula');
  if (!/[a-z]/.test(password)) fallos.push('password: al menos una minuscula');
  if (!/[0-9]/.test(password)) fallos.push('password: al menos un numero');
  if (fallos.length > 0) throw new ValidationError(fallos);
  return password;
}

// Para LOGIN basta con que la contrasena venga: NO se aplica la complejidad de
// registro, de modo que una contrasena incorrecta siempre produzca 401 y nunca
// un 400 de validacion.
function validarPasswordLogin(password) {
  if (typeof password !== 'string' || password === '') {
    throw new ValidationError(['password: es obligatorio']);
  }
  return password;
}

function validarNombre(nombre, { requerido = true } = {}) {
  if (nombre === undefined || nombre === null || String(nombre).trim() === '') {
    if (requerido) throw new ValidationError(['nombre: es obligatorio']);
    return null;
  }
  const normalizado = String(nombre).trim();
  if (normalizado.length > 120) {
    throw new ValidationError(['nombre: maximo 120 caracteres']);
  }
  return normalizado;
}

function validarCodigo(codigo) {
  if (typeof codigo !== 'string' || codigo.trim() === '') {
    throw new ValidationError(['codigo: es obligatorio']);
  }
  return codigo.trim();
}

function validarTokenEnlace(token) {
  if (typeof token !== 'string' || token.trim() === '') {
    throw new ValidationError(['token: es obligatorio']);
  }
  return token.trim();
}

function validarIdPositivo(valor, campo = 'id') {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) {
    throw new ValidationError([`${campo}: debe ser un entero positivo`]);
  }
  return n;
}

module.exports = {
  validarCorreo,
  validarPassword,
  validarPasswordLogin,
  validarNombre,
  validarCodigo,
  validarTokenEnlace,
  validarIdPositivo,
};
