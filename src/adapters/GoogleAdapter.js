'use strict';

// ============================================================================
// PATRON: ADAPTER
// Archivo: src/adapters/GoogleAdapter.js
// Problema que resuelve: el perfil que devuelve Google tiene una forma propia
// (sub, email, name...). El resto del sistema trabaja con UNA estructura de
// identidad comun: { proveedor, proveedorUid, correo, nombre }. Este adaptador
// traduce el perfil de Google a ese formato, de modo que las estrategias y el
// servicio de cuentas no dependan del proveedor.
// ============================================================================
class GoogleAdapter {
  static adaptar(perfil) {
    return {
      proveedor: 'google',
      proveedorUid: String(perfil.sub),
      correo: perfil.email ? String(perfil.email).trim().toLowerCase() : null,
      nombre: perfil.name || null,
    };
  }
}

module.exports = GoogleAdapter;
