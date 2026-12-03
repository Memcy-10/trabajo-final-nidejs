'use strict';

const CuentaRepository = require('../repositories/CuentaRepository');
const cryptoUtil = require('../utils/crypto');
const { UnauthorizedError, ForbiddenError } = require('../errors/AppError');
const LoginStrategy = require('./LoginStrategy');

// ============================================================================
// PATRON: STRATEGY (concreta: correo + contrasena)
// Archivo: src/strategies/CorreoStrategy.js
// Problema que resuelve: encapsula la verificacion de credenciales por correo.
// Aplica el requisito de NO revelar si el correo existe o si la contrasena es
// incorrecta (mismo 401 en ambos casos) y 403 cuando la cuenta no esta
// verificada. La contrasena se compara con scrypt + timingSafeEqual.
// ============================================================================
class CorreoStrategy extends LoginStrategy {
  get nombre() {
    return 'correo';
  }

  async autenticar({ correo, password }) {
    const cuenta = await CuentaRepository.buscarPorCorreo(correo);

    // Mismo error para correo inexistente, sin contrasena o contrasena erronea.
    const credencialesInvalidas = () =>
      new UnauthorizedError('Credenciales invalidas', [
        'correo o contrasena incorrectos',
      ]);

    if (!cuenta) throw credencialesInvalidas();
    if (!cuenta.passwordHash || !cuenta.passwordSalt) throw credencialesInvalidas();

    const coincide = await cryptoUtil.verificarPassword(
      password,
      cuenta.passwordHash,
      cuenta.passwordSalt
    );
    if (!coincide) throw credencialesInvalidas();

    // Contrasena correcta pero cuenta sin verificar -> 403.
    if (!cuenta.verificada) {
      throw new ForbiddenError('Cuenta no verificada', [
        'Debes verificar tu correo antes de iniciar sesion',
      ]);
    }

    return cuenta;
  }
}

module.exports = new CorreoStrategy();
