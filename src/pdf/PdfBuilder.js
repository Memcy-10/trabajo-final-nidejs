'use strict';

const PDFDocument = require('pdfkit');
const logger = require('../utils/logger');
const { PdfGenerationError } = require('../errors/AppError');

/**
 * Constructor de PDF usando la librería pdfkit (nada de puppeteer ni armado manual).
 * Genera el documento en memoria (Buffer); NUNCA escribe archivos a disco.
 *
 * Resuelve:
 *  - Acentos y eñe (fuente Helvetica estándar, codificación WinAnsi).
 *  - Paginación "Página X de Y" con la opción bufferPages de pdfkit.
 *  - Saltos de página oportunos según doc.heightOfString / doc.y y el margen.
 *  - Caso "Sin registros" y caso sin personas.
 */
class PdfBuilder {
  constructor() {
    this.margen = 50;
    this.margenInferior = 72; // reserva para el pie con el número de página
  }

  /* ------------------------- utilidades de formato ------------------------- */

  _anchoContenido(doc) {
    return doc.page.width - this.margen * 2;
  }

  _nombreCompleto(persona) {
    const nombre = (persona && persona.nombre) || '';
    const apellido = (persona && persona.apellido) || '';
    const completo = `${nombre} ${apellido}`.trim();
    return completo || 'Sin nombre';
  }

  // Formatea fecha y hora legibles (dd/mm/aaaa hh:mm:ss).
  _formatoFechaHora(fecha) {
    const p = (n) => String(n).padStart(2, '0');
    const dia = p(fecha.getDate());
    const mes = p(fecha.getMonth() + 1);
    const anio = fecha.getFullYear();
    const hora = p(fecha.getHours());
    const min = p(fecha.getMinutes());
    const seg = p(fecha.getSeconds());
    return `${dia}/${mes}/${anio} ${hora}:${min}:${seg}`;
  }

  // Formato para el nombre del archivo: AAAA-MM-DD.
  _formatoFechaArchivo(fecha) {
    const p = (n) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${p(fecha.getMonth() + 1)}-${p(fecha.getDate())}`;
  }

  // Espacio vertical disponible antes del margen inferior.
  _espacioDisponible(doc) {
    return doc.page.height - this.margenInferior - doc.y;
  }

  // Agrega una página si la altura necesaria no cabe en el espacio restante.
  _asegurarEspacio(doc, alturaNecesaria) {
    if (this._espacioDisponible(doc) < alturaNecesaria) {
      doc.addPage();
    }
  }

  /* --------------------------- construcción PDF --------------------------- */

  /**
   * Construye el PDF y resuelve un Buffer.
   * @param {Object}   payload
   * @param {string}   payload.correo   Email de la cuenta solicitante (del JWT).
   * @param {Array}    payload.personas Personas activas a listar.
   * @param {Date}     payload.fecha    Momento de generación.
   * @returns {Promise<Buffer>}
   */
  build({ correo, personas, fecha }) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          bufferPages: true, // permite numerar páginas al final
          margin: this.margen,
          info: {
            Title: 'Reporte de Personas',
            Author: 'Servicio de Reportes',
            Subject: 'Reporte generado a partir de datos de gestión'
          }
        });

        const chunks = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', (error) => {
          logger.error(`Error en el stream del PDF: ${error.message}`);
          reject(new PdfGenerationError('Falló el stream del PDF', [error.message]));
        });

        const datos = Array.isArray(personas) ? personas : [];

        // 1) Encabezado + cuerpos + (posibles) saltos de página.
        this._dibujarEncabezado(doc, { correo, total: datos.length, fecha });
        if (datos.length === 0) {
          this._dibujarSinPersonas(doc);
        } else {
          datos.forEach((persona, i) => this._dibujarPersona(doc, persona, i + 1));
        }

        // 2) Numeración de páginas (debe hacerse al final, tras el contenido).
        this._dibujarPieDePagina(doc);

        doc.end();
      } catch (error) {
        logger.error(`Error generando el PDF: ${error.message}`);
        reject(
          error instanceof PdfGenerationError
            ? error
            : new PdfGenerationError('No fue posible generar el reporte PDF', [error.message])
        );
      }
    });
  }

  _dibujarEncabezado(doc, { correo, total, fecha }) {
    doc.font('Helvetica-Bold').fontSize(20).fillColor('#0d47a1');
    doc.text('Reporte de Personas', { align: 'center' });

    doc.moveDown(0.4);
    doc.font('Helvetica').fontSize(10).fillColor('#455a64');
    doc.text(`Fecha de generación: ${this._formatoFechaHora(fecha)}`, { align: 'center' });
    doc.text(`Generado para: ${correo || 'No disponible'}`, { align: 'center' });
    doc.text(`Total de personas: ${total}`, { align: 'center' });

    doc.moveDown(0.6);
    const y = doc.y;
    doc.strokeColor('#cfd8dc').lineWidth(1);
    doc.moveTo(this.margen, y).lineTo(doc.page.width - this.margen, y).stroke();
    doc.moveDown(0.8);
  }

  _dibujarSinPersonas(doc) {
    doc.moveDown(1);
    doc.font('Helvetica-Oblique').fontSize(13).fillColor('#607d8b');
    doc.text('No se encontraron personas para generar el reporte.', { align: 'center' });
  }

  _dibujarPersona(doc, persona, indice) {
    // Estimación de altura de la cabecera que no debe quedar cortada: si no
    // cabe al menos la cabecera + un par de líneas, saltamos de página.
    const altoCabecera = doc
      .font('Helvetica-Bold')
      .fontSize(13)
      .heightOfString(`${indice}. ${this._nombreCompleto(persona)}`, {
        width: this._anchoContenido(doc)
      });
    this._asegurarEspacio(doc, altoCabecera + 60);

    // --- Cabecera de la persona ---
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0d47a1');
    doc.text(`${indice}. ${this._nombreCompleto(persona)}`);
    doc.moveDown(0.3);

    // --- Datos básicos ---
    const nacimiento = persona.fecha_nacimiento || 'No registrada';
    const edad = persona.edad !== undefined && persona.edad !== null ? persona.edad : 'No registrada';
    const ciudad = persona.ciudad || 'No registrada';

    doc.font('Helvetica').fontSize(11).fillColor('#212121');
    this._escribirLinea(doc, `Fecha de nacimiento: ${nacimiento}`);
    this._escribirLinea(doc, `Edad: ${edad}`);
    this._escribirLinea(doc, `Ciudad: ${ciudad}`);
    doc.moveDown(0.3);

    // --- Teléfonos ---
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#37474f');
    this._escribirLinea(doc, 'Teléfonos:');
    const telefonos = Array.isArray(persona.telefonos) ? persona.telefonos : [];
    if (telefonos.length === 0) {
      this._escribirSinRegistros(doc);
    } else {
      telefonos.forEach((telefono) => {
        const numero = telefono.numero || 'Sin número';
        const tipo = telefono.tipo || 'Sin tipo';
        const estado = telefono.activo === true ? 'Activo' : 'Inactivo';
        doc.font('Helvetica').fontSize(10).fillColor('#212121');
        this._escribirLinea(doc, `  - ${numero} (${tipo}) - ${estado}`);
      });
    }
    doc.moveDown(0.3);

    // --- Perfiles sociales ---
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#37474f');
    this._escribirLinea(doc, 'Perfiles sociales:');
    const perfiles = Array.isArray(persona.perfiles_sociales) ? persona.perfiles_sociales : [];
    if (perfiles.length === 0) {
      this._escribirSinRegistros(doc);
    } else {
      perfiles.forEach((perfil) => {
        const red = perfil.red_social || 'Sin red';
        const url = perfil.url_perfil || 'Sin URL';
        doc.font('Helvetica').fontSize(10).fillColor('#1565c0');
        this._escribirLinea(doc, `  - ${red}: ${url}`);
      });
    }

    doc.moveDown(0.5);
    // Separador entre personas.
    const y = doc.y;
    doc.strokeColor('#eceff1').lineWidth(1);
    doc.moveTo(this.margen, y).lineTo(doc.page.width - this.margen, y).stroke();
    doc.moveDown(0.6);
  }

  // Escribe una línea comprobando previamente el espacio vertical disponible.
  _escribirLinea(doc, texto) {
    const alto = doc.heightOfString(texto, { width: this._anchoContenido(doc) });
    this._asegurarEspacio(doc, alto + 4);
    doc.text(texto, { width: this._anchoContenido(doc) });
  }

  _escribirSinRegistros(doc) {
    doc.font('Helvetica-Oblique').fontSize(10).fillColor('#90a4ae');
    this._escribirLinea(doc, '  Sin registros');
  }

  // Añade "Página X de Y" en cada página ya generada (bufferPages).
  _dibujarPieDePagina(doc) {
    const rango = doc.bufferedPageRange(); // { start, count }
    const total = rango.count;

    for (let i = 0; i < total; i += 1) {
      doc.switchToPage(rango.start + i);

      // Evita que pdfkit agregue una página nueva al escribir cerca del borde.
      const margenInferiorOriginal = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      const y = doc.page.height - 45;
      doc.font('Helvetica').fontSize(9).fillColor('#90a4ae');
      doc.text(`Página ${i + 1} de ${total}`, this.margen, y, {
        width: this._anchoContenido(doc),
        align: 'center',
        lineBreak: false
      });

      doc.page.margins.bottom = margenInferiorOriginal;
    }
  }
}

module.exports = PdfBuilder;
