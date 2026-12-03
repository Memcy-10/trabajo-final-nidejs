'use strict';

const logger = require('../utils/logger');
const gestionClient = require('../clients/GestionClient');
const PdfBuilder = require('../pdf/PdfBuilder');

/**
 * PATRON: FACADE
 * ---------------------------------------------------------------------------
 * Punto de entrada unico del dominio de reportes. El controlador solo invoca
 * generarReporte(); esta fachada coordina los subsistemas complejos:
 *   1. Obtencion de datos desde el servicio de gestion (cliente HTTP decorado).
 *   2. Organizacion/filtrado de las personas.
 *   3. Construccion del PDF (PdfBuilder).
 * Asi se oculta esa complejidad detras de una interfaz simple.
 */
class ReporteService {
  constructor(cliente = gestionClient, creadorPdf = new PdfBuilder()) {
    this.gestion = cliente;
    this.pdfBuilder = creadorPdf;
  }

  _formatoFechaArchivo(fecha) {
    const p = (n) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${p(fecha.getMonth() + 1)}-${p(fecha.getDate())}`;
  }

  /**
   * Genera el reporte de personas en PDF.
   * @param {Object} params
   * @param {string} params.token   Token del usuario (se reenvia a gestion).
   * @param {string} params.correo  Email de la cuenta solicitante (del JWT).
   * @returns {Promise<{buffer: Buffer, nombreArchivo: string}>}
   */
  async generarReporte({ token, correo }) {
    // 1) Datos desde gestion (fetch + timeout + reintentos via Decorator).
    const personas = await this.gestion.obtenerDetalleUsuarios(token);

    // 2) Organizacion: solo personas activas (activo !== false).
    const personasActivas = personas.filter((persona) => persona && persona.activo !== false);

    logger.info(
      `Generando reporte: ${personasActivas.length} persona(s) activa(s) de ${personas.length} recibida(s)`
    );

    // 3) Construccion del PDF (en memoria, sin tocar disco).
    const fecha = new Date();
    const buffer = await this.pdfBuilder.build({
      correo,
      personas: personasActivas,
      fecha
    });

    const nombreArchivo = `reporte_personas_${this._formatoFechaArchivo(fecha)}.pdf`;

    return { buffer, nombreArchivo };
  }
}

// Instancia compartida (Fachada lista para usar desde el controlador).
module.exports = new ReporteService();
module.exports.ReporteService = ReporteService;
