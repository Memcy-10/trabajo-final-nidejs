'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const logger = require('../utils/logger');
const { UnauthorizedError } = require('../errors/AppError');

/**
 * Middleware de autenticacion.
 * Lee "Authorization: Bearer <token>", verifica la firma HS256 con JWT_SECRET
 * y coloca el payload en req.cuenta (sub = id de cuenta, correo = email).
 * Token ausente / invalido / expirado => 401 con la forma de error estandar.
 */
function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      throw new UnauthorizedError();
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedError();
    }

    // Solo se VERIFICA; este servicio no emite tokens.
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

    // Payload normalizado para el resto del flujo (sub = id, correo = email).
    req.cuenta = {
      id: payload.sub,
      correo: payload.correo || payload.email || null,
      payload
    };
    req.token = token; // Necesario para reenviar el token a gestion.

    return next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }
    logger.warn(`Autenticacion fallida: ${error.message}`);
    return next(
      new UnauthorizedError('No autorizado', ['Token ausente, invalido o expirado'])
    );
  }
}

module.exports = auth;
