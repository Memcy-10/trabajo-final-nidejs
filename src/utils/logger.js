'use strict';

/**
 * PATRON: SINGLETON
 * ---------------------------------------------------------------------------
 * Un unico logger compartido por todo el proceso. La primera invocacion
 * construye la instancia y las siguientes la reutilizan (misma referencia),
 * evitando multiples configuraciones de salida.
 */

class Logger {
  constructor() {
    if (Logger._instance) {
      // Si ya existe una instancia, se retorna la misma (Singleton).
      return Logger._instance;
    }

    this.niveles = ['debug', 'info', 'warn', 'error'];
    this.nivelMinimo = process.env.LOG_LEVEL || 'info';
    Logger._instance = this;
  }

  // Marca temporal ISO para cada linea de log.
  _timestamp() {
    return new Date().toISOString();
  }

  _escribir(nivel, mensaje, meta) {
    if (this.niveles.indexOf(nivel) < this.niveles.indexOf(this.nivelMinimo)) {
      return; // El nivel configurado filtra mensajes menos severos.
    }

    const linea = `[${this._timestamp()}] [${nivel.toUpperCase()}] ${mensaje}`;
    const salida = nivel === 'error' ? console.error : console.log;

    if (meta !== undefined) {
      salida(linea, meta);
    } else {
      salida(linea);
    }
  }

  debug(mensaje, meta) {
    this._escribir('debug', mensaje, meta);
  }

  info(mensaje, meta) {
    this._escribir('info', mensaje, meta);
  }

  warn(mensaje, meta) {
    this._escribir('warn', mensaje, meta);
  }

  error(mensaje, meta) {
    this._escribir('error', mensaje, meta);
  }

  // Punto de acceso unico al Singleton.
  static getInstance() {
    if (!Logger._instance) {
      Logger._instance = new Logger();
    }
    return Logger._instance;
  }
}

// Cache de la instancia a nivel de clase (Singleton). _instance no es
// enumerable del prototipo; se define una sola vez.
Logger._instance = null;

module.exports = Logger.getInstance();
