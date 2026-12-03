// src/middleware/notFound.js
// Manejador 404 para rutas no registradas. Mantiene la MISMA forma de error.
function notFound(req, res) {
  res.status(404).json({
    error: 'Ruta no encontrada',
    detalles: [`No existe la ruta ${req.method} ${req.originalUrl}`],
  });
}

module.exports = notFound;
