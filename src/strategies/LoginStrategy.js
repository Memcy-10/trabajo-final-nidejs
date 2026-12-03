'use strict';

// ============================================================================
// PATRON: STRATEGY (interfaz base)
// Archivo: src/strategies/LoginStrategy.js
// Problema que resuelve: el servicio debe iniciar sesion de varias formas
// (correo/contrasena, Google, Facebook) sin llenarse de condicionales. Cada
// mecanismo es una estrategia intercambiable con la MISMA interfaz `autenticar`,
// devolviendo siempre una instancia de Cuenta.
// ============================================================================
class LoginStrategy {
  // Identificador del mecanismo ('correo' | 'google' | 'facebook').
  get nombre() {
    throw new Error('LoginStrategy.nombre debe implementarse');
  }

  // Verifica las credenciales/el flujo y devuelve una Cuenta autenticada.
  // eslint-disable-next-line no-unused-vars
  async autenticar(_contexto) {
    throw new Error('LoginStrategy.autenticar debe implementarse');
  }
}

module.exports = LoginStrategy;
