// src/utils/logger.js
// PATRON SINGLETON: una sola instancia de logger para todo el servicio.
// Se usa un campo estatico privado para garantizar la unicidad: si se
// intenta instanciar de nuevo, se devuelve siempre la misma instancia.
class Logger {
  static #instancia = null;

  #prefijo;

  constructor(prefijo = 'gestion-personal') {
    if (Logger.#instancia) {
      return Logger.#instancia;
    }
    this.#prefijo = prefijo;
    Logger.#instancia = this;
  }

  #formatear(nivel, mensaje) {
    return `[${new Date().toISOString()}] [${nivel}] [${this.#prefijo}] ${mensaje}`;
  }

  info(mensaje, extra) {
    if (extra !== undefined) {
      console.log(this.#formatear('INFO', mensaje), extra);
      return;
    }
    console.log(this.#formatear('INFO', mensaje));
  }

  warn(mensaje, extra) {
    if (extra !== undefined) {
      console.warn(this.#formatear('WARN', mensaje), extra);
      return;
    }
    console.warn(this.#formatear('WARN', mensaje));
  }

  error(mensaje, extra) {
    if (extra !== undefined) {
      console.error(this.#formatear('ERROR', mensaje), extra);
      return;
    }
    console.error(this.#formatear('ERROR', mensaje));
  }

  debug(mensaje, extra) {
    if (extra !== undefined) {
      console.debug(this.#formatear('DEBUG', mensaje), extra);
      return;
    }
    console.debug(this.#formatear('DEBUG', mensaje));
  }
}

module.exports = new Logger();
