const crypto = require('crypto');
const config = require('../config/env');

const CHAVE = crypto
  .createHmac('sha256', config.jwt.secret)
  .update('csrf:v1')
  .digest();

const TTL_MS = 2 * 60 * 60 * 1000;

function assinar(payload) {
  return crypto.createHmac('sha256', CHAVE).update(payload).digest('base64url');
}

function comparacaoSegura(a, b) {
  const bufferA = Buffer.from(String(a || ''), 'utf8');
  const bufferB = Buffer.from(String(b || ''), 'utf8');
  if (bufferA.length !== bufferB.length || bufferA.length === 0) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}

function gerarTokenCsrf() {
  const payload = Buffer.from(
    JSON.stringify({ nonce: crypto.randomBytes(16).toString('hex'), exp: Date.now() + TTL_MS })
  ).toString('base64url');
  return `${payload}.${assinar(payload)}`;
}

function validarTokenCsrf(token) {
  if (!token || typeof token !== 'string') return false;
  const partes = token.split('.');
  if (partes.length !== 2) return false;

  const [payload, assinatura] = partes;
  if (!comparacaoSegura(assinatura, assinar(payload))) return false;

  try {
    const dados = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof dados.exp === 'number' && dados.exp > Date.now();
  } catch (err) {
    return false;
  }
}

function lerCookie(req, nome) {
  const cabecalho = req.headers.cookie;
  if (!cabecalho) return null;
  for (const parte of cabecalho.split(';')) {
    const separador = parte.indexOf('=');
    if (separador === -1) continue;
    if (parte.slice(0, separador).trim() === nome) {
      return decodeURIComponent(parte.slice(separador + 1).trim());
    }
  }
  return null;
}

function emitirCookieCsrf(res) {
  const token = gerarTokenCsrf();
  res.cookie(config.security.csrfCookieName, token, {
    httpOnly: false,
    secure: config.security.cookieSecure,
    sameSite: config.security.cookieSameSite,
    path: '/',
    maxAge: TTL_MS,
  });
  return token;
}

function verificarCsrf(req, res, next) {
  if (!config.security.csrfEnabled) return next();
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const tokenHeader = req.get(config.security.csrfHeaderName);
  const tokenCookie = lerCookie(req, config.security.csrfCookieName);

  if (!tokenHeader) {
    return res.status(403).json({
      erro: 'Token CSRF ausente. Obtain-o em GET /api/auth/csrf e envie no header X-CSRF-Token.',
    });
  }

  if (!validarTokenCsrf(tokenHeader)) {
    return res.status(403).json({ erro: 'Token CSRF inválido ou expirado.' });
  }

  if (tokenCookie && !comparacaoSegura(tokenCookie, tokenHeader)) {
    return res.status(403).json({ erro: 'Token CSRF divergente entre cookie e requisição.' });
  }

  next();
}

module.exports = {
  gerarTokenCsrf,
  validarTokenCsrf,
  emitirCookieCsrf,
  lerCookie,
  verificarCsrf,
};
