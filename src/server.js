'use strict';

const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger');

// Manejo de promesas rechazadas no capturadas: se registran, sin tumbar el
// proceso por completo.
process.on('unhandledRejection', (motivo) => {
  logger.error('Promesa rechazada no manejada (unhandledRejection)', motivo);
});

// Arranque del servidor HTTP. `postgres` es lazy, por lo que arranca sin BD.
const server = app.listen(env.PORT, () => {
  logger.info(`Servicio de autenticacion escuchando en el puerto ${env.PORT}`);
});

module.exports = server;
