'use strict';

const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const logger = require('./utils/logger');
const routes = require('./routes');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./errors/errorHandler');

// Construye y exporta la app Express. Lo usan tanto src/server.js (npm start)
// como api/index.js (Vercel), garantizando el mismo comportamiento.
function crearApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  // CORS configurable: "*" o lista separada por comas.
  const origenes =
    env.CORS_ORIGIN === '*'
      ? '*'
      : env.CORS_ORIGIN.split(',')
          .map((o) => o.trim())
          .filter(Boolean);
  app.use(cors({ origin: origenes }));

  // Raiz: health-check del servicio.
  app.get('/', (_req, res) => {
    res.status(200).json({
      servicio: 'autenticacion',
      mensaje: 'Servicio de autenticacion activo',
      estado: 'activo',
      hora: new Date().toISOString(),
    });
  });

  // API
  app.use('/api', routes);

  // 404 + manejador de errores centralizado (mismo contrato JSON siempre).
  app.use(notFound);
  app.use(errorHandler);

  logger.info('App Express construida');
  return app;
}

module.exports = crearApp();
