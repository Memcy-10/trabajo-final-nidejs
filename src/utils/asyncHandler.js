// src/utils/asyncHandler.js
// Envuelve controladores async para reenviar cualquier rechazo al
// errorHandler centralizado sin repetir try/catch (aunque los controladores
// tambien usan try/catch explicito).
function asyncHandler(fn) {
  return function envoltura(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
