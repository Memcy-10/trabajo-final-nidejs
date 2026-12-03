'use strict';

const reporteService = require('../services/ReporteService');

/**
 * Controlador del endpoint GET /api/reportes/personas.
 * Delega toda la logica en la Fachada (ReporteService) y solo se encarga de
 * fijar las cabeceras HTTP y enviar el PDF como Buffer.
 */
async function generarReportePersonas(req, res, next) {
  try {
    const correo = req.cuenta ? req.cuenta.correo : null;

    // La Fachada orquesta fetch + organizacion + PDF.
    const { buffer, nombreArchivo } = await reporteService.generarReporte({
      token: req.token,
      correo
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.setHeader('Content-Length', buffer.length);

    // Se envia el PDF ya construido (en memoria), sin escribir a disco.
    return res.end(buffer);
  } catch (error) {
    return next(error);
  }
}

module.exports = { generarReportePersonas };
