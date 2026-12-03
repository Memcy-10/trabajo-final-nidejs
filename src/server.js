'use strict';

const { env, validateEnv } = require('./config/env');
const logger = require('./utils/logger');

/**
 * Punto de arranque para ejecucion normal (npm start).
 * Construye la app compartida y la pone a escuchar.
 */

// Falla rapido si falta configuracion critica (JWT_SECRET / GESTION_API_URL).
try {
  validateEnv();
} catch (error) {
  logger.error(`Configuracion invalida: ${error.message}`);
  process.exit(1);
}

const app = require('./app');

const PORT = env.PORT;

const servidor = app.listen(PORT, () => {
  logger.info(`Servicio de reportes escuchando en el puerto ${PORT}`);
});

/**
 * Manejo de promesas rechazadas no capturadas: se registran para no tumbar
 * el proceso silenciosamente.
 */
process.on('unhandledRejection', (reason) => {
  logger.error('unhandledRejection (promesa no manejada)', {
    reason: reason instanceof Error ? reason.stack : reason
  });
});

process.on('uncaughtException', (error) => {
  logger.error('uncaughtException no controlada', { mensaje: error.message, stack: error.stack });
});

// Cierre ordenado.
function cerrarSenal(senal) {
  logger.info(`Recibida señal ${senal}. Cerrando servidor...`);
  servidor.close(() => process.exit(0));
}
process.on('SIGTERM', () => cerrarSenal('SIGTERM'));
process.on('SIGINT', () => cerrarSenal('SIGINT'));

module.exports = servidor;
