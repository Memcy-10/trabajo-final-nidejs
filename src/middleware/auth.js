// src/middleware/auth.js
// Middleware de autenticacion para TODAS las rutas bajo /api.
// Lee "Authorization: Bearer <token>", verifica HS256 con JWT_SECRET y deja
// los datos decodificados en req.cuenta (id = sub, correo = correo).
// Si falta, es invalido o esta expirado -> 401 con forma de error estandar.
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { UnauthorizedError } = require('../errors/AppError');

function auth(req, res, next) {
  try {
    const cabecera = req.headers.authorization || '';
    const [esquema, token] = cabecera.split(' ');

    if (esquema !== 'Bearer' || !token) {
      return next(new UnauthorizedError());
    }

    // Verificacion explicita del algoritmo HS256.
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });

    // Datos de la cuenta autenticada disponibles para los controladores/servicios.
    req.cuenta = {
      id: payload.sub,
      correo: payload.correo,
    };

    return next();
  } catch (err) {
    // Token forjado/expirado/secreto ausente -> mismo 401 generico.
    return next(new UnauthorizedError());
  }
}

module.exports = auth;
