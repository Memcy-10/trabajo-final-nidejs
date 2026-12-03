'use strict';

const env = require('../config/env');
const OAuthStrategy = require('./OAuthStrategy');
const { fetchJson } = require('./OAuthStrategy');
const FacebookAdapter = require('../adapters/FacebookAdapter');
const { UnauthorizedError } = require('../errors/AppError');

// Endpoints FIJOS de Facebook Graph (version fijada);
// scopes/redirect vienen de variables de entorno.
const FACEBOOK_VERSION = 'v18.0';
const FACEBOOK_AUTH_URL = `https://www.facebook.com/${FACEBOOK_VERSION}/dialog/oauth`;
const FACEBOOK_TOKEN_URL = `https://graph.facebook.com/${FACEBOOK_VERSION}/oauth/access_token`;
const FACEBOOK_PROFILE_URL = `https://graph.facebook.com/${FACEBOOK_VERSION}/me`;

// ============================================================================
// PATRON: STRATEGY (concreta: Facebook OAuth 2.0)
// Archivo: src/strategies/FacebookStrategy.js
// Problema que resuelve: mecanismo de login con Facebook con scopes
// `email public_profile`. Usa FacebookAdapter para normalizar el perfil.
// ============================================================================
class FacebookStrategy extends OAuthStrategy {
  get nombre() {
    return 'facebook';
  }
  get proveedor() {
    return 'facebook';
  }
  get urlAutorizacionBase() {
    return FACEBOOK_AUTH_URL;
  }
  get clientId() {
    return env.FACEBOOK_APP_ID;
  }
  get clientSecret() {
    return env.FACEBOOK_APP_SECRET;
  }
  get redirectUri() {
    return env.FACEBOOK_REDIRECT_URI;
  }
  get scope() {
    return 'email public_profile';
  }

  async intercambiarCodigo(code) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      code,
    });
    const datos = await fetchJson(
      `${FACEBOOK_TOKEN_URL}?${params.toString()}`,
      { method: 'GET' },
      'facebook'
    );
    if (!datos.access_token) {
      throw new UnauthorizedError('Autenticacion con Facebook fallida', [
        'no se obtuvo access_token',
      ]);
    }
    return datos.access_token;
  }

  async obtenerPerfil(accessToken) {
    const params = new URLSearchParams({
      fields: 'id,name,email',
      access_token: accessToken,
    });
    return fetchJson(
      `${FACEBOOK_PROFILE_URL}?${params.toString()}`,
      { method: 'GET' },
      'facebook'
    );
  }

  adaptar(perfil) {
    return FacebookAdapter.adaptar(perfil);
  }
}

module.exports = new FacebookStrategy();
