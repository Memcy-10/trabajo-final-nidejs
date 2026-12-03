'use strict';

const sql = require('../db/pool');

// Repository del codigo de intercambio OAuth. Tras el callback se genera un
// codigo de un solo uso (hash en BD, TTL corto) que la app cambia por un JWT.
// Esto evita enviar el JWT en la URL. Tabla: authentication.oauth_codigo.
class OAuthCodigoRepository {
  async crear({ codigoHash, cuentaId, expiraEn }) {
    const filas = await sql`
      INSERT INTO authentication.oauth_codigo
        (codigo_hash, cuenta_id, expira_en, usado)
      VALUES
        (${codigoHash}, ${cuentaId}, ${expiraEn}, false)
      RETURNING id, codigo_hash, cuenta_id, expira_en, usado
    `;
    return filas[0] || null;
  }

  async buscarPorHash(codigoHash) {
    const filas = await sql`
      SELECT id, codigo_hash, cuenta_id, expira_en, usado
      FROM authentication.oauth_codigo
      WHERE codigo_hash = ${codigoHash}
      LIMIT 1
    `;
    return filas[0] || null;
  }

  async marcarUsado(id) {
    await sql`
      UPDATE authentication.oauth_codigo
      SET usado = true
      WHERE id = ${id}
    `;
  }
}

module.exports = new OAuthCodigoRepository();
