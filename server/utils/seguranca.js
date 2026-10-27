const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/env');

const tokensRevogados = new Map();

function limparTokensRevogados() {
  const agora = Date.now();
  for (const [id, expiraEm] of tokensRevogados) {
    if (expiraEm <= agora) tokensRevogados.delete(id);
  }
}

async function hashSenha(senha) {
  return bcrypt.hash(senha, config.bcryptRounds);
}

async function compararSenhas(senha, hash) {
  return bcrypt.compare(senha, hash);
}

function gerarToken(payload) {
  const id = crypto.randomUUID();
  const token = jwt.sign({ ...payload, jti: id }, config.jwt.secret, {
    algorithm: config.jwt.algorithm,
    expiresIn: config.jwt.expiration,
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
  });
  return { token, jti: id };
}

function verificarToken(token) {
  const payload = jwt.verify(token, config.jwt.secret, {
    algorithms: [config.jwt.algorithm],
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
  });
  if (payload.jti && tokensRevogados.has(payload.jti)) {
    const erro = new Error('Token revogado.');
    erro.name = 'TokenRevogadoError';
    throw erro;
  }
  return payload;
}

function revogarToken(payload) {
  if (!payload || !payload.jti) return false;
  const expiraEm = payload.exp ? payload.exp * 1000 : Date.now() + config.jwt.expiration * 1000;
  tokensRevogados.set(payload.jti, expiraEm);
  limparTokensRevogados();
  return true;
}

function gerarSenhaForte(tamanho = 24) {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  const bytes = crypto.randomBytes(tamanho);
  let senha = '';
  for (let i = 0; i < tamanho; i += 1) {
    senha += alfabeto[bytes[i] % alfabeto.length];
  }
  return senha;
}

function comparacaoSegura(a, b) {
  const bufferA = Buffer.from(String(a || ''), 'utf8');
  const bufferB = Buffer.from(String(b || ''), 'utf8');
  if (bufferA.length !== bufferB.length || bufferA.length === 0) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}

module.exports = {
  hashSenha,
  compararSenhas,
  gerarToken,
  verificarToken,
  revogarToken,
  gerarSenhaForte,
  comparacaoSegura,
};
