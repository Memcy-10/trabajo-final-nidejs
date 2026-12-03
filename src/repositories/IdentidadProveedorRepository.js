'use strict';

const sql = require('../db/pool');
const IdentidadProveedor = require('../models/IdentidadProveedor');

// Repository de identidades de proveedor externo (Google / Facebook).
// Aisla el SQL de authentication.identidad_proveedor.
class IdentidadProveedorRepository {
  async crear({ cuentaId, proveedor, proveedorUid }) {
    const filas = await sql`
      INSERT INTO authentication.identidad_proveedor
        (cuenta_id, proveedor, proveedor_uid)
      VALUES
        (${cuentaId}, ${proveedor}, ${proveedorUid})
      RETURNING id, cuenta_id, proveedor, proveedor_uid
    `;
    return IdentidadProveedor.desdeFila(filas[0]);
  }

  async buscarPorProveedorUid(proveedor, proveedorUid) {
    const filas = await sql`
      SELECT id, cuenta_id, proveedor, proveedor_uid
      FROM authentication.identidad_proveedor
      WHERE proveedor = ${proveedor} AND proveedor_uid = ${proveedorUid}
      LIMIT 1
    `;
    return IdentidadProveedor.desdeFila(filas[0]);
  }
}

module.exports = new IdentidadProveedorRepository();
