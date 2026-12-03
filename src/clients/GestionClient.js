'use strict';

const { env } = require('../config/env');
const logger = require('../utils/logger');
const { retryDecorator } = require('../decorators/retryDecorator');
const { GestionServiceError } = require('../errors/AppError');

/**
 * Cliente HTTP hacia el servicio de "gestion".
 *
 * Aplica el PATRON DECORATOR: la llamada cruda (_obtenerDetalleCrudo) se
 * envuelve con retryDecorator para obtener reintentos + medicion de tiempo.
 * Usa AbortController para imponer el timeout configurable por intento.
 */
class GestionClient {
  constructor() {
    this.baseUrl = env.GESTION_API_URL;
    this.timeoutMs = env.GESTION_TIMEOUT_MS;
    this.retries = env.GESTION_RETRIES;

    // Decoramos la llamada cruda: reintentos + timing (Decorator).
    this._obtenerDetalleConReintentos = retryDecorator(
      this._obtenerDetalleCrudo.bind(this),
      { retries: this.retries, nombre: 'GestionClient.detalle', esperaBaseMs: 800 }
    );
  }

  /**
   * Llamada HTTP cruda a gestion para obtener el detalle de usuarios.
   * Un unico intento, con AbortController para el timeout. Lanza
   * GestionServiceError ante fallos de red / timeout / respuestas no-2xx.
   *
   * @param {string} token Token JWT del usuario (se reenvia como Bearer).
   * @returns {Promise<Array>} Arreglo de personas.
   */
  async _obtenerDetalleCrudo(token) {
    const url = `${this.baseUrl}/api/usuarios/detalle`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      logger.debug(`GET ${url} (timeout ${this.timeoutMs} ms)`);

      const respuesta = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          // Se reenvia el token del usuario para que gestion lo autorice.
          Authorization: `Bearer ${token}`
        },
        signal: controller.signal
      });

      if (!respuesta.ok) {
        // 4xx/5xx: se decide el estado expuesto mas abajo.
        const texto = await respuesta.text().catch(() => '');
        const error = new GestionServiceError(
          'El servicio de gestion respondio con un error',
          respuesta.status >= 500 ? 503 : 502,
          [`HTTP ${respuesta.status} ${respuesta.statusText}`, texto.slice(0, 300)]
        );
        error.httpStatusGestion = respuesta.status;
        throw error;
      }

      const datos = await respuesta.json();
      return datos;
    } catch (error) {
      // Timeout => AbortError.
      if (error.name === 'AbortError') {
        throw new GestionServiceError(
          'El servicio de gestion no respondio a tiempo',
          503,
          [`Timeout de ${this.timeoutMs} ms en ${url}`]
        );
      }

      // Error ya normalizado (respuesta no-2xx).
      if (error instanceof GestionServiceError) {
        throw error;
      }

      // Fallo de red u otro (DNS, conexion rechazada, JSON invalido, etc.).
      throw new GestionServiceError(
        'No fue posible comunicarse con el servicio de gestion',
        502,
        [`${error.name}: ${error.message}`]
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Obtiene el detalle de usuarios aplicando reintentos y timing (Decorator).
   * @param {string} token Token JWT del usuario.
   * @returns {Promise<Array>} Arreglo de personas.
   */
  async obtenerDetalleUsuarios(token) {
    const respuesta = await this._obtenerDetalleConReintentos(token);

    // La respuesta esperada es un arreglo de personas. Se acepta un objeto
    // con propiedad "personas" como envoltorio por flexibilidad.
    if (Array.isArray(respuesta)) {
      return respuesta;
    }
    if (respuesta && Array.isArray(respuesta.personas)) {
      return respuesta.personas;
    }
    if (respuesta && Array.isArray(respuesta.data)) {
      return respuesta.data;
    }

    throw new GestionServiceError(
      'Respuesta inesperada del servicio de gestion',
      502,
      ['Se esperaba un arreglo de personas']
    );
  }
}

// Se exporta un unico cliente para que el resto del codigo comparta config.
module.exports = new GestionClient();
