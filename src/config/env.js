'use strict';

require('dotenv').config();

/**
 * Carga y expone la configuracion desde variables de entorno.
 * No hay URLs ni secretos hardcodeados: todo proviene del entorno.
 */

// Convierte a entero con valor por defecto seguro si el valor es invalido.
function toInt(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

const env = {
  // Puerto: server.js usa PORT o SERVER_PORT, con 3002 como valor por defecto.
  PORT: process.env.PORT || process.env.SERVER_PORT || 3002,

  // Secreto compartido para VERIFICAR los JWT (HS256). Este servicio solo verifica.
  JWT_SECRET: process.env.JWT_SECRET || '',

  // CORS: lista separada por coma o "*".
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // URL base del servicio de gestion (sin barra final).
  GESTION_API_URL: (process.env.GESTION_API_URL || '').replace(/\/+$/, ''),

  // Timeout por intento y numero de reintentos adicionales.
  GESTION_TIMEOUT_MS: toInt(process.env.GESTION_TIMEOUT_MS, 15000),
  GESTION_RETRIES: toInt(process.env.GESTION_RETRIES, 2),

  // Entorno de ejecucion.
  NODE_ENV: process.env.NODE_ENV || 'development'
};

// Valida configuracion critica al arranque para fallar rapido y claro.
function validateEnv() {
  const faltantes = [];
  if (!env.JWT_SECRET) faltantes.push('JWT_SECRET');
  if (!env.GESTION_API_URL) faltantes.push('GESTION_API_URL');
  if (faltantes.length > 0) {
    throw new Error(
      `Configuracion incompleta. Defina las variables: ${faltantes.join(', ')}`
    );
  }
}

module.exports = { env, validateEnv };
