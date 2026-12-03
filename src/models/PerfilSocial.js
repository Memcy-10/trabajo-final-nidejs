// src/models/PerfilSocial.js
// Modelo de dominio PerfilSocial (tabla intermedia red_social <-> usuario).
const { LONGITUDES, esUrlValida } = require('../utils/validators');

class PerfilSocial {
  #redSocialId;

  #usuarioId;

  #urlPerfil;

  constructor({ redSocialId = null, usuarioId = null, urlPerfil = '' } = {}) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  set redSocialId(valor) {
    if (valor === null || valor === undefined) {
      this.#redSocialId = null;
      return;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new Error('PerfilSocial.redSocialId debe ser un entero positivo');
    }
    this.#redSocialId = numero;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set usuarioId(valor) {
    if (valor === null || valor === undefined) {
      this.#usuarioId = null;
      return;
    }
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new Error('PerfilSocial.usuarioId debe ser un entero positivo');
    }
    this.#usuarioId = numero;
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  set urlPerfil(valor) {
    const limpio = String(valor ?? '').trim();
    if (limpio.length > LONGITUDES.urlPerfil) {
      throw new Error(`PerfilSocial.urlPerfil no debe superar ${LONGITUDES.urlPerfil} caracteres`);
    }
    // La validacion de formato http(s) se exige cuando el valor no esta vacio.
    if (limpio !== '' && !esUrlValida(limpio)) {
      throw new Error('PerfilSocial.urlPerfil debe iniciar con http:// o https://');
    }
    this.#urlPerfil = limpio;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new PerfilSocial({
      redSocialId: fila.red_social_id,
      usuarioId: fila.usuario_id,
      urlPerfil: fila.url_perfil,
    });
  }

  toJSON() {
    return {
      red_social_id: this.#redSocialId,
      usuario_id: this.#usuarioId,
      url_perfil: this.#urlPerfil,
    };
  }
}

module.exports = PerfilSocial;
