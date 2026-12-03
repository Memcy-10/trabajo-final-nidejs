// Punto de entrada para Vercel (serverless).
// Vercel espera que el archivo exporte un handler de Express; reutilizamos
// la misma app construida en src/app.js para no duplicar configuracion.
// NOTE: `npm start` sigue funcionando porque src/server.js es quien hace app.listen.
module.exports = require('../src/app');
