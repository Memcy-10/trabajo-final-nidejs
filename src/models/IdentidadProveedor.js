'use strict';

// Modelo de dominio de la identidad de proveedor externo (Google / Facebook).
// Representa el vinculo (proveedor, proveedor_uid) asociado a una cuenta.
class IdentidadProveedor {
  #id;
  #cuentaId;
  #proveedor;
  #proveedorUid;

  constructor({ id = null, cuentaId, proveedor, proveedorUid } = {}) {
    this.id = id;
    this.cuentaId = cuentaId;
    this.proveedor = proveedor;
    this.proveedorUid = proveedorUid;
  }

  get id() {
    return this.#id;
  }
  set id(valor) {
    this.#id = valor === null || valor === undefined ? null : Number(valor);
  }

  get cuentaId() {
    return this.#cuentaId;
  }
  set cuentaId(valor) {
    const n = Number(valor);
    if (!Number.isInteger(n) || n <= 0) {
      throw new TypeError('IdentidadProveedor.cuentaId debe ser entero positivo');
    }
    this.#cuentaId = n;
  }

  get proveedor() {
    return this.#proveedor;
  }
  set proveedor(valor) {
    if (valor !== 'google' && valor !== 'facebook') {
      throw new TypeError("IdentidadProveedor.proveedor debe ser 'google' o 'facebook'");
    }
    this.#proveedor = valor;
  }

  get proveedorUid() {
    return this.#proveedorUid;
  }
  set proveedorUid(valor) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      throw new TypeError('IdentidadProveedor.proveedorUid es obligatorio');
    }
    this.#proveedorUid = valor;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new IdentidadProveedor({
      id: fila.id,
      cuentaId: fila.cuenta_id,
      proveedor: fila.proveedor,
      proveedorUid: fila.proveedor_uid,
    });
  }

  toPublico() {
    return {
      id: this.#id,
      cuentaId: this.#cuentaId,
      proveedor: this.#proveedor,
      proveedorUid: this.#proveedorUid,
    };
  }

  toJSON() {
    return this.toPublico();
  }
}

module.exports = IdentidadProveedor;
