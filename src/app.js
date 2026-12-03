'use strict';

const express = require('express');
const cors = require('cors');

const { env } = require('./config/env');
const logger = require('./utils/logger');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./errors/errorHandler');

/**
 * Construye la aplicacion Express. No llama a listen(): eso lo hace server.js
 * (y Vercel usa este mismo export a traves de api/index.js).
 */
function createApp() {
  const app = express();

  // Necesario cuando la app corre detras de un proxy (Render/Vercel).
  app.set('trust proxy', true);

  // CORS configurable: lista separada por coma o "*".
  const origenConfig = env.CORS_ORIGIN;
  let corsOptions;
  if (origenConfig === '*' || origenConfig === '') {
    corsOptions = { origin: true };
  } else {
    const origenes = origenConfig.split(',').map((o) => o.trim()).filter(Boolean);
    corsOptions = { origin: origenes };
  }
  app.use(cors(corsOptions));

  app.use(express.json());

  // Ruta raiz de salud/identificacion del servicio.
  app.get('/', (req, res) => {
    res.status(200).json({
      servicio: 'reportes',
      mensaje: 'Servicio de reportes activo',
      estado: 'activo',
      hora: new Date().toISOString()
    });
  });

  // Rutas de negocio: /api/reportes/...
  app.use('/api', routes);

  // 404 y manejador central de errores (forma { error, detalles }).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

module.exports = app;
module.exports.createApp = createApp;
