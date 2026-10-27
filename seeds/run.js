const bcrypt = require('bcrypt');
const db = require('../server/config/database');
const config = require('../server/config/env');

const email = config.seed.email;
const senha = config.seed.senha;
const nome = config.seed.nome;

async function seed() {
  if (!senha || senha.length < 12) {
    throw new Error(
      'SEED_ADMIN_PASSWORD ausente ou com menos de 12 caracteres. Defina no arquivo .env ou rode "npm run secrets:generate".'
    );
  }

  const existente = db.prepare('SELECT id, password_hash FROM usuarios WHERE email = ?').get(email.toLowerCase());
  if (existente) {
    const senhaConfere = await bcrypt.compare(senha, existente.password_hash);
    if (senhaConfere) {
      console.log('Usuário admin já existe com a senha configurada, seed ignorado.');
      db.close();
      return;
    }
    const novoHash = await bcrypt.hash(senha, config.bcryptRounds);
    db.prepare('UPDATE usuarios SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(novoHash, existente.id);
    console.log(`Senha do administrador atualizada conforme o .env: ${email}`);
    db.close();
    return;
  }

  const hash = await bcrypt.hash(senha, config.bcryptRounds);

  db.prepare('INSERT INTO usuarios (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(nome, email.toLowerCase(), hash, 'admin');

  console.log(`Usuário admin criado: ${email}`);
  console.log('IMPORTANTE: altere a senha padrão após o primeiro acesso em produção.');
  db.close();
}

seed().catch(err => {
  console.error('Erro no seed:', err.message);
  try {
    db.close();
  } catch (erroFechamento) {
    console.error('Erro ao fechar o banco:', erroFechamento.message);
  }
  process.exit(1);
});
