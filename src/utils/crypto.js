'use strict';

const crypto = require('crypto');

// Utilidades criptograficas centralizadas.
// Contrasenas con scrypt + salt aleatorio; los codigos/tokens/state se guardan
// SIEMPRE hasheados (SHA-256) en la base de datos, nunca en claro.

const SCRYPT_KEYLEN = 64;

function generarSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function hashPassword(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, derivada) => {
      if (err) return reject(err);
      resolve(derivada.toString('hex'));
    });
  });
}

async function verificarPassword(password, hashGuardado, salt) {
  if (!hashGuardado || !salt) return false;
  const calculado = await hashPassword(password, salt);
  const a = Buffer.from(calculado, 'hex');
  const b = Buffer.from(hashGuardado, 'hex');
  // timingSafeEqual exige misma longitud.
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Codigo numerico de 6 digitos (verificacion por codigo).
function generarCodigo() {
  const n = crypto.randomInt(0, 1000000);
  return String(n).padStart(6, '0');
}

// Token de enlace (URL-safe) para verificacion por link.
function generarTokenEnlace() {
  return crypto.randomBytes(32).toString('hex');
}

// Hash SHA-256 en hex (para codigos, tokens y state). Nunca reversible.
function hashSha256(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

// Codigo de intercambio OAuth (para el redirect ?codigo=).
function generarCodigoOAuth() {
  return crypto.randomBytes(24).toString('hex');
}

module.exports = {
  generarSalt,
  hashPassword,
  verificarPassword,
  generarCodigo,
  generarTokenEnlace,
  hashSha256,
  generarCodigoOAuth,
};
