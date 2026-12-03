'use strict';

const sql = require('../db/pool');
const CodigoVerificacion = require('../models/CodigoVerificacion');

// Repository del codigo de verificacion: aisla el SQL de la tabla
// authentication.codigo_verificacion. Solo se manejan hashes.
class CodigoVerificacionRepository {
  async crear({ cuentaId, codigoHash, tipo, expiraEn }) {
    const filas = await sql`
      INSERT INTO authentication.codigo_verificacion
        (cuenta_id, codigo_hash, tipo, expira_en, usado, intentos)
      VALUES
        (${cuentaId}, ${codigoHash}, ${tipo}, ${expiraEn}, false, 0)
      RETURNING id, cuenta_id, codigo_hash, tipo, expira_en, usado, intentos, creado_en
    `;
    return CodigoVerificacion.desdeFila(filas[0]);
  }

  // Busca el codigo/token mas reciente que coincida (hash + tipo). No filtra por
  // estado: el servicio decide si esta expirado, usado o sin intentos.
  async buscarPorHashTipo(codigoHash, tipo) {
    const filas = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, expira_en, usado, intentos, creado_en
      FROM authentication.codigo_verificacion
      WHERE codigo_hash = ${codigoHash} AND tipo = ${tipo}
      ORDER BY id DESC
      LIMIT 1
    `;
    return CodigoVerificacion.desdeFila(filas[0]);
  }

  // Codigo/token pendiente (usado = false) mas reciente de una cuenta y tipo.
  // Sirve para contar intentos fallidos del codigo numerico.
  async buscarPendientePorCuenta(cuentaId, tipo) {
    const filas = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, expira_en, usado, intentos, creado_en
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId} AND tipo = ${tipo} AND usado = false
      ORDER BY id DESC
      LIMIT 1
    `;
    return CodigoVerificacion.desdeFila(filas[0]);
  }

  // Anula (marca usado) todos los codigos/tokens pendientes de una cuenta.
  // Se usa al reenviar la verificacion y al consumir un codigo.
  async anularPendientesDeCuenta(cuentaId) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET usado = true
      WHERE cuenta_id = ${cuentaId} AND usado = false
    `;
  }

  async incrementarIntentos(id) {
    const filas = await sql`
      UPDATE authentication.codigo_verificacion
      SET intentos = intentos + 1
      WHERE id = ${id}
      RETURNING intentos
    `;
    return filas[0] ? filas[0].intentos : 0;
  }

  async marcarUsado(id) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET usado = true
      WHERE id = ${id}
    `;
  }
}

module.exports = new CodigoVerificacionRepository();
