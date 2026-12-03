'use strict';

const sql = require('../db/pool');

// Repository del state OAuth (anti-CSRF). Se guarda SIEMPRE hasheado en la BD
// (nunca en memoria, para soportar multiples instancias/serverless).
// Tabla: authentication.oauth_state (state_hash es PK).
class OAuthStateRepository {
  async crear({ stateHash, proveedor, expiraEn }) {
    const filas = await sql`
      INSERT INTO authentication.oauth_state
        (state_hash, proveedor, expira_en, usado)
      VALUES
        (${stateHash}, ${proveedor}, ${expiraEn}, false)
      RETURNING state_hash, proveedor, expira_en, usado
    `;
    return filas[0] || null;
  }

  async buscarPorHash(stateHash) {
    const filas = await sql`
      SELECT state_hash, proveedor, expira_en, usado
      FROM authentication.oauth_state
      WHERE state_hash = ${stateHash}
      LIMIT 1
    `;
    return filas[0] || null;
  }

  async marcarUsado(stateHash) {
    await sql`
      UPDATE authentication.oauth_state
      SET usado = true
      WHERE state_hash = ${stateHash}
    `;
  }
}

module.exports = new OAuthStateRepository();
