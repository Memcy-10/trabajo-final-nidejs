// src/app.js
// Construye y exporta la aplicacion Express (sin escuchar). Esto permite
// reutilizarla tanto en `npm start` (src/server.js) como en Vercel (api/index.js).
const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const auth = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./errors/errorHandler');
const routes = require('./routes');

const app = express();

// CORS configurable por CORS_ORIGIN (lista separada por comas o '*').
const origenes = config.corsOrigin === '*'
  ? '*'
  : config.corsOrigin.split(',').map((origen) => origen.trim()).filter(Boolean);
app.use(cors({ origin: origenes }));

// Parseo de JSON.
app.use(express.json());

// Health-check raiz (publico).
app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'gestion',
    mensaje: 'Servicio de gestion de personal activo',
    estado: 'activo',
    hora: new Date().toISOString(),
  });
});

// Todas las rutas /api pasan por el middleware de autenticacion.
app.use('/api', auth, routes);

// 404 y manejador de errores centralizado (deben ir al final).
app.use(notFound);
app.use(errorHandler);

module.exports = app;
