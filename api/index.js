'use strict';

// Punto de entrada para Vercel (Serverless Function).
// Reutiliza la MISMA app Express que usa `npm start` (src/app.js),
// de modo que ambos entornos comparten exactamente la misma logica.
module.exports = require('../src/app');
