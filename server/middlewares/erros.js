function tratarErros(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Payload excede o tamanho máximo permitido.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON malformado.' });
  }

  if (err.name === 'SyntaxError' && err.status === 400) {
    return res.status(400).json({ erro: 'Requisição inválida.' });
  }

  if (err.message === 'Origem não permitida pela política CORS.') {
    return res.status(403).json({ erro: 'Origem não permitida.' });
  }

  const status = err.status || 500;
  const body = { erro: err.message || 'Erro interno do servidor.' };
  if (err.erros) body.erros = err.erros;
  if (req.id) body.requestId = req.id;

  if (status >= 500) {
    console.error(`[ERRO][${req.id}] ${err.message}`, err.stack);
    if (require('../config/env').isProducao) {
      body.erro = 'Erro interno do servidor.';
      delete body.erros;
    }
  }

  return res.status(status).json(body);
}

module.exports = { tratarErros };
