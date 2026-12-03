'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { UnauthorizedError } = require('../errors/AppError');

// Middleware de autenticacion para rutas protegidas.
// Lee "Authorization: Bearer <token>", verifica HS256 con JWT_SECRET y expone el
// payload en req.cuenta. El MISMO formato de JWT lo verifican los servicios
// gestion y reportes.
function autenticar(req, _res, next) {
  const cabecera = req.headers.authorization || '';
  const [esquema, token] = cabecera.split(' ');

  const noAutorizado = () =>
    new UnauthorizedError('No autorizado', [
      'Token ausente, invalido o expirado',
    ]);

  if (!token || esquema !== 'Bearer') {
    return next(noAutorizado());
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    // sub llega como string; correo es el correo de la cuenta.
    req.cuenta = {
      sub: String(payload.sub),
      correo: payload.correo,
    };
    return next();
  } catch (_err) {
    return next(noAutorizado());
  }
}

module.exports = { autenticar };
