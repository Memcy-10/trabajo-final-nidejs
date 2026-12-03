'use strict';

const logger = require('../utils/logger');

/**
 * PATRON: DECORATOR
 * ---------------------------------------------------------------------------
 * Envuelve una funcion asincrona de llamada HTTP para agregarle, de forma
 * transparente, dos responsabilidades transversales:
 *   1. Reintentos ante fallos (con espera incremental entre intentos).
 *   2. Medicion del tiempo total de ejecucion (timing).
 *
 * La funcion original NO conoce nada de reintentos ni de cronometraje; el
 * decorador la "adorna" y devuelve una funcion con la misma firma.
 *
 * @param {Function} fn          Funcion async a decorar (recibe ...args).
 * @param {Object}   options
 * @param {number}   options.retries   Reintentos adicionales (default 2).
 * @param {string}   options.nombre    Etiqueta para los logs.
 * @param {number}   options.esperaMs  Espera base entre intentos (ms).
 * @returns {Function} Funcion decorada.
 */
function retryDecorator(fn, options = {}) {
  const retries = Number.isFinite(options.retries) ? options.retries : 2;
  const nombre = options.nombre || fn.name || 'operacion';
  const esperaBaseMs = Number.isFinite(options.esperaMs) ? options.esperaMs : 500;

  // La funcion devuelta conserva la firma y el contexto de la original.
  return async function decorada(...args) {
    const intentosTotales = retries + 1; // primer intento + reintentos
    const inicio = Date.now();
    let ultimoError;

    for (let intento = 1; intento <= intentosTotales; intento += 1) {
      try {
        const resultado = await fn.apply(this, args);
        const duracionMs = Date.now() - inicio;
        logger.info(
          `[${nombre}] exito en intento ${intento}/${intentosTotales} (${duracionMs} ms)`
        );
        return resultado;
      } catch (error) {
        ultimoError = error;
        const duracionMs = Date.now() - inicio;
        logger.warn(
          `[${nombre}] fallo en intento ${intento}/${intentosTotales} (${duracionMs} ms): ${error.message}`
        );

        if (intento < intentosTotales) {
          // Espera incremental para dar tiempo a despertar servicios suspendidos.
          const espera = esperaBaseMs * intento;
          await new Promise((resolve) => setTimeout(resolve, espera));
        }
      }
    }

    const duracionTotalMs = Date.now() - inicio;
    logger.error(
      `[${nombre}] agotados los ${intentosTotales} intentos tras ${duracionTotalMs} ms`
    );
    throw ultimoError;
  };
}

module.exports = { retryDecorator };
