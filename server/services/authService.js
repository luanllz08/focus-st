const UsuarioModel = require('../models/usuarioModel');
const AuditoriaModel = require('../models/auditoriaModel');
const { compararSenhas, gerarToken } = require('../utils/seguranca');
const { AcaoAuditoria } = require('../utils/enums');

function criarErro(mensagem, status, codigo) {
  const erro = new Error(mensagem);
  erro.status = status;
  if (codigo) erro.codigo = codigo;
  return erro;
}

const AuthService = {
  async autenticar(email, password, meta) {
    if (!email || !password) {
      throw criarErro('Preencha e-mail e senha.', 400);
    }

    const usuario = UsuarioModel.buscarPorEmail(email);

    if (!usuario) {
      AuditoriaModel.registrar({
        acao: AcaoAuditoria.LOGIN_FALHA,
        dados_novos: { email },
        ip_origem: meta.ip,
        user_agent: meta.userAgent,
      });
      throw criarErro('E-mail ou senha incorretos.', 401);
    }

    const senhaValida = await compararSenhas(password, usuario.password_hash);
    if (!senhaValida) {
      AuditoriaModel.registrar({
        id_usuario: usuario.id,
        acao: AcaoAuditoria.LOGIN_FALHA,
        dados_novos: { email },
        ip_origem: meta.ip,
        user_agent: meta.userAgent,
      });
      throw criarErro('E-mail ou senha incorretos.', 401);
    }

    const { token } = gerarToken({
      userId: usuario.id,
      role: usuario.role,
    });

    AuditoriaModel.registrar({
      id_usuario: usuario.id,
      acao: AcaoAuditoria.LOGIN_SUCESSO,
      ip_origem: meta.ip,
      user_agent: meta.userAgent,
    });

    return {
      token,
      user: {
        id: usuario.id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role,
      },
    };
  },
};

module.exports = AuthService;
