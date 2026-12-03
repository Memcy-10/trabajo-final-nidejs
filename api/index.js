'use strict';

// Punto de entrada para Vercel: reexporta la misma app de Express que usa
// "npm start" (src/server.js), de modo que ambos entornos comparten logica.
module.exports = require('../src/app');
