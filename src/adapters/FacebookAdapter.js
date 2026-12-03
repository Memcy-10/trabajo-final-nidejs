'use strict';

// ============================================================================
// PATRON: ADAPTER
// Archivo: src/adapters/FacebookAdapter.js
// Problema que resuelve: Facebook devuelve el perfil como (id, name, email...).
// Se traduce a la MISMA estructura de identidad comun que GoogleAdapter:
// { proveedor, proveedorUid, correo, nombre }. Asi la estrategia de Facebook y
// la de Google comparten el mismo consumidor (resolucion de cuenta).
// ============================================================================
class FacebookAdapter {
  static adaptar(perfil) {
    return {
      proveedor: 'facebook',
      proveedorUid: String(perfil.id),
      correo: perfil.email ? String(perfil.email).trim().toLowerCase() : null,
      nombre: perfil.name || null,
    };
  }
}

module.exports = FacebookAdapter;
