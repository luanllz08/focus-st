const criarApp = require('./app');
const config = require('./config/env');

const app = criarApp();

const server = app.listen(config.port, config.host, () => {
  console.log(`Focus STT ativo em http://${config.host}:${config.port} [${config.ambiente}]`);
  console.log(`Frontend: ${config.frontend.dir}`);
  for (const aviso of config.avisos) {
    console.warn(`[AVISO] ${aviso}`);
  }
});

server.requestTimeout = config.security.requestTimeoutMs;
server.headersTimeout = config.security.headersTimeoutMs;
server.keepAliveTimeout = config.security.keepAliveTimeoutMs;

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Porta ${config.port} já está em uso. Altere PORT no arquivo .env.`);
    process.exit(1);
  }
  console.error('Erro ao iniciar o servidor:', err.message);
  process.exit(1);
});

let encerrando = false;

function shutdown(signal) {
  if (encerrando) return;
  encerrando = true;
  console.log(`\n${signal} recebido. Encerrando servidor...`);
  server.close(() => {
    try {
      require('./config/database').close();
    } catch (err) {
      console.error('Erro ao fechar o banco de dados:', err.message);
    }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (motivo) => {
  console.error('Promise rejeitada sem tratamento:', motivo);
});

module.exports = server;
