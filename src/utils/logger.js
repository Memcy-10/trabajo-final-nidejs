'use strict';

// ============================================================================
// PATRON: SINGLETON
// Archivo: src/utils/logger.js
// Problema que resuelve: multiples modulos necesitan registrar eventos/errores.
// Si cada uno creara su propio logger tendriamos salidas descoordinadas y
// costosas. Aqui se expone UNA unica instancia compartida (module.exports es
// cacheado por Node por defecto), garantizando formato y destino unicos.
// ============================================================================

const env = require('../config/env');

const NIVELES = { error: 0, warn: 1, info: 2, debug: 3 };
const NIVEL_ACTUAL = env.NODE_ENV === 'production' ? 'info' : 'debug';

function serializar(dato) {
  if (dato instanceof Error) {
    // Nunca exponemos el stack al cliente; aqui solo va al log del servidor.
    return { mensaje: dato.message, stack: dato.stack };
  }
  if (typeof dato === 'object' && dato !== null) {
    try {
      return JSON.parse(JSON.stringify(dato));
    } catch (_e) {
      return String(dato);
    }
  }
  return dato;
}

class Logger {
  #contexto;

  constructor(contexto = 'autenticacion') {
    this.#contexto = contexto;
  }

  #emit(nivel, mensaje, meta) {
    if (NIVELES[nivel] > NIVELES[NIVEL_ACTUAL]) return;
    const entrada = {
      hora: new Date().toISOString(),
      nivel,
      contexto: this.#contexto,
      mensaje,
    };
    if (meta !== undefined) entrada.meta = serializar(meta);
    const linea = JSON.stringify(entrada);
    if (nivel === 'error') {
      console.error(linea);
    } else if (nivel === 'warn') {
      console.warn(linea);
    } else {
      console.log(linea);
    }
  }

  info(mensaje, meta) {
    this.#emit('info', mensaje, meta);
  }

  warn(mensaje, meta) {
    this.#emit('warn', mensaje, meta);
  }

  error(mensaje, meta) {
    this.#emit('error', mensaje, meta);
  }

  debug(mensaje, meta) {
    this.#emit('debug', mensaje, meta);
  }

  conContexto(contexto) {
    return new Logger(`${this.#contexto}:${contexto}`);
  }
}

// Instancia unica (Singleton).
const logger = new Logger();

module.exports = logger;
