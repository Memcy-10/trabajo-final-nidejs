'use strict';

const env = require('../config/env');
const OAuthStrategy = require('./OAuthStrategy');
const { fetchJson } = require('./OAuthStrategy');
const GoogleAdapter = require('../adapters/GoogleAdapter');
const { UnauthorizedError } = require('../errors/AppError');

// Endpoints FIJOS de Google (no son URLs de la app; scopes/redirect vienen de env).
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

// ============================================================================
// PATRON: STRATEGY (concreta: Google OAuth 2.0)
// Archivo: src/strategies/GoogleStrategy.js
// Problema que resuelve: mecanismo de login con Google con scopes
// `openid email profile`. Usa GoogleAdapter para normalizar el perfil.
// ============================================================================
class GoogleStrategy extends OAuthStrategy {
  get nombre() {
    return 'google';
  }
  get proveedor() {
    return 'google';
  }
  get urlAutorizacionBase() {
    return GOOGLE_AUTH_URL;
  }
  get clientId() {
    return env.GOOGLE_CLIENT_ID;
  }
  get clientSecret() {
    return env.GOOGLE_CLIENT_SECRET;
  }
  get redirectUri() {
    return env.GOOGLE_REDIRECT_URI;
  }
  get scope() {
    return 'openid email profile';
  }

  async intercambiarCodigo(code) {
    const cuerpo = new URLSearchParams({
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    });
    const datos = await fetchJson(
      GOOGLE_TOKEN_URL,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: cuerpo.toString(),
      },
      'google'
    );
    if (!datos.access_token) {
      throw new UnauthorizedError('Autenticacion con Google fallida', [
        'no se obtuvo access_token',
      ]);
    }
    return datos.access_token;
  }

  async obtenerPerfil(accessToken) {
    return fetchJson(
      GOOGLE_USERINFO_URL,
      { headers: { Authorization: `Bearer ${accessToken}` } },
      'google'
    );
  }

  adaptar(perfil) {
    return GoogleAdapter.adaptar(perfil);
  }
}

module.exports = new GoogleStrategy();
