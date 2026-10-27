const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const ARQUIVO_ENV = path.join(RAIZ, '.env');
const ARQUIVO_EXEMPLO = path.join(RAIZ, '.env.example');

const argumentos = process.argv.slice(2);
const rotacionar = argumentos.includes('--rotacionar');
const somenteJwt = argumentos.includes('--somente-jwt');
const somenteSenha = argumentos.includes('--somente-senha');

function gerarHexadecimal(bytes) {
  return crypto.randomBytes(bytes).toString('hex');
}

function gerarSenha(tamanho = 20) {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#%&*';
  const bytes = crypto.randomBytes(tamanho);
  let senha = '';
  for (let i = 0; i < tamanho; i += 1) {
    senha += alfabeto[bytes[i] % alfabeto.length];
  }
  return senha;
}

function garantirEnv() {
  if (fs.existsSync(ARQUIVO_ENV)) return;
  if (!fs.existsSync(ARQUIVO_EXEMPLO)) {
    throw new Error('.env.example não encontrado. Execute a partir da raiz do projeto.');
  }
  fs.copyFileSync(ARQUIVO_EXEMPLO, ARQUIVO_ENV);
  console.log('.env criado a partir de .env.example');
}

function aplicar(chave, valor) {
  const conteudo = fs.readFileSync(ARQUIVO_ENV, 'utf8');
  const padrao = new RegExp(`^(\\s*${chave}\\s*=).*$`, 'm');
  let novoConteudo;

  if (padrao.test(conteudo)) {
    novoConteudo = conteudo.replace(padrao, (_, prefixo) => `${prefixo}${valor}`);
  } else {
    novoConteudo = `${conteudo.replace(/\s*$/, '')}\n${chave}=${valor}\n`;
  }

  fs.writeFileSync(ARQUIVO_ENV, novoConteudo, { mode: 0o600 });
}

function sincronizarComExemplo() {
  if (!fs.existsSync(ARQUIVO_EXEMPLO)) return;

  const exemplo = fs.readFileSync(ARQUIVO_EXEMPLO, 'utf8');
  const conteudo = fs.readFileSync(ARQUIVO_ENV, 'utf8');

  const chavesExemplo = [...exemplo.matchAll(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/gm)].map((m) => m[1]);
  const chavesAtuais = new Set(
    [...conteudo.matchAll(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/gm)].map((m) => m[1])
  );

  const faltantes = chavesExemplo.filter((chave) => !chavesAtuais.has(chave));
  if (faltantes.length === 0) return;

  const linhas = faltantes.map((chave) => {
    const definicao = new RegExp(`^\\s*${chave}\\s*=(.*)$`, 'm').exec(exemplo);
    return `${chave}=${definicao[1].trim()}`;
  });

  const novoConteudo =
    `${conteudo.replace(/\s*$/, '')}\n\n` +
    `# --- Variáveis sincronizadas do .env.example por npm run secrets:generate ---\n` +
    `${linhas.join('\n')}\n`;

  fs.writeFileSync(ARQUIVO_ENV, novoConteudo, { mode: 0o600 });
  console.log(`${faltantes.length} variável(is) sincronizada(s) do .env.example.`);
}

function verificarIgnorado() {
  try {
    execFileSync('git', ['check-ignore', '-q', '.env'], { cwd: RAIZ, stdio: 'ignore' });
    console.log('OK: o arquivo .env está protegido pelo .gitignore.');
  } catch (err) {
    console.warn('ATENÇÃO: o arquivo .env NÃO está ignorado pelo Git. Corrija o .gitignore.');
  }
}

function main() {
  garantirEnv();
  sincronizarComExemplo();

  let senhaGerada = null;

  if (!somenteJwt) {
    const existeSenha = /^\s*SEED_ADMIN_PASSWORD\s*=(.+)$/m.exec(
      fs.readFileSync(ARQUIVO_ENV, 'utf8')
    );
    const valorAtual = existeSenha ? existeSenha[1].trim() : '';
    const precisaGerar = rotacionar || !valorAtual || valorAtual.startsWith('CHANGE_ME');
    if (precisaGerar) {
      senhaGerada = gerarSenha();
      aplicar('SEED_ADMIN_PASSWORD', senhaGerada);
    }
  }

  if (!somenteSenha) {
    const existeSegredo = /^\s*JWT_SECRET\s*=(.+)$/m.exec(
      fs.readFileSync(ARQUIVO_ENV, 'utf8')
    );
    const valorAtual = existeSegredo ? existeSegredo[1].trim() : '';
    const precisaGerar = rotacionar || !valorAtual || valorAtual.startsWith('CHANGE_ME');
    if (precisaGerar) {
      aplicar('JWT_SECRET', gerarHexadecimal(32));
      console.log('JWT_SECRET gerado (64 caracteres hexadecimais).');
    } else {
      console.log('JWT_SECRET já definido e mantido.');
    }
  }

  try {
    fs.chmodSync(ARQUIVO_ENV, 0o600);
  } catch (err) {
    console.warn('Não foi possível ajustar as permissões do .env:', err.message);
  }

  verificarIgnorado();

  if (senhaGerada) {
    console.log(`SEED_ADMIN_PASSWORD gerado: ${senhaGerada}`);
    console.log('Guarde este valor: ele será usado por "npm run db:seed" para criar o administrador.');
  }

  console.log('Segredos gravados em .env (permissões 600).');
}

try {
  main();
} catch (err) {
  console.error('Erro ao gerar segredos:', err.message);
  process.exit(1);
}
