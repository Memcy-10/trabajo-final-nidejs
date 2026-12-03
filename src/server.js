// src/server.js
// Arranque local: importa la app y levanta el servidor HTTP.
const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');

// Manejo central de promesas rechazadas no capturadas: solo se registra.
process.on('unhandledRejection', (motivo) => {
  logger.error('unhandledRejection', motivo instanceof Error ? motivo.stack : motivo);
});

process.on('uncaughtException', (err) => {
  logger.error('uncaughtException', err && err.stack ? err.stack : err);
});

const server = app.listen(config.port, () => {
  logger.info(`Servicio 'gestion' escuchando en el puerto ${config.port}`);
});

module.exports = server;
