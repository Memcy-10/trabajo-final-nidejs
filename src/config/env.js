// src/config/env.js
// Centraliza la lectura de variables de entorno para que ningun modulo
// acceda directamente a process.env. Asi "no hay URLs hardcodeadas".
require('dotenv').config();

const config = {
  // Puerto: se respeta el orden pedido por la convencion del proyecto.
  port: process.env.PORT || process.env.SERVER_PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  dbPrepare: process.env.DB_PREPARE === 'true',
  dbSsl: process.env.DB_SSL === 'false' ? false : 'require',
  jwtSecret: process.env.JWT_SECRET,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = config;
