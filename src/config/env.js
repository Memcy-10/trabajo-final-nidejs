'use strict';

// Carga centralizada de variables de entorno.
// Ningun modulo del proyecto debe leer process.env directamente para reglas de
// negocio: todo pasa por este archivo para mantener un unico punto de verdad.
const path = require('path');
const dotenv = require('dotenv');

// .env es opcional (en Vercel las variables llegan por el entorno del host).
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const appRedirectConfigurada = (process.env.APP_REDIRECT_URL || '').trim();
const appRedirectObsoleta =
  /\/api\/auth\/oauth\/resultado\/?$/i.test(appRedirectConfigurada);

function intOr(valor, defecto) {
  const n = parseInt(valor, 10);
  return Number.isFinite(n) && n > 0 ? n : defecto;
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Puerto unico del servicio (prioridad al convencional PORT).
  PORT: process.env.PORT || process.env.SERVER_PORT || 3001,

  // Base de datos
  DATABASE_URL: process.env.DATABASE_URL || '',
  DB_PREPARE: process.env.DB_PREPARE === 'true',
  DB_SSL: process.env.DB_SSL === 'false' ? false : 'require',
  DB_SCHEMA: 'authentication',

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'cambia-este-secreto-en-produccion',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // EmailJS
  EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || '',
  EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID || '',
  EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY || '',
  EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY || '',

  // OAuth Google
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || '',

  // OAuth Facebook
  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || '',
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET || '',
  FACEBOOK_REDIRECT_URI: process.env.FACEBOOK_REDIRECT_URI || '',

  // Redireccion de la app (nunca lleva JWT en la URL, solo ?codigo=).
  // En local apunta al frontend (Expo) en localhost:8081.
  APP_REDIRECT_URL:
    (appRedirectConfigurada && !appRedirectObsoleta
      ? appRedirectConfigurada
      : '') ||
    'http://localhost:8081/auth/callback',

  // TTLs y limites (en minutos / horas / intentos)
  CODE_TTL_MINUTES: intOr(process.env.CODE_TTL_MINUTES, 15),
  LINK_TTL_HOURS: intOr(process.env.LINK_TTL_HOURS, 24),
  MAX_INTENTOS: intOr(process.env.MAX_INTENTOS, 5),
  OAUTH_CODE_TTL_MINUTES: intOr(process.env.OAUTH_CODE_TTL_MINUTES, 5),
  OAUTH_STATE_TTL_MINUTES: intOr(process.env.OAUTH_STATE_TTL_MINUTES, 10),
};

module.exports = env;
