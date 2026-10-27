const PesquisaService = require('../services/pesquisaService');
const { TIPOS } = require('../services/pesquisaService');

const TIPOS_VALIDOS = new Set(Object.values(TIPOS));
const AREAS_VALIDAS = new Set(['exatas', 'biologicas', 'humanas']);
const NIVEIS_VALIDOS = new Set(['ensino-medio', 'vestibular', 'superior']);
const TAMANHO_MAXIMO = 120;
const TAMANHO_MINIMO = 2;

function normalizarConsulta(valor) {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, TAMANHO_MAXIMO);
}

function normalizarLista(valor, permitidos) {
  if (typeof valor !== 'string' || !valor.trim()) return [];
  return valor
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => permitidos.has(item));
}

const PesquisaController = {
  async buscar(req, res, next) {
    try {
      const termo = normalizarConsulta(req.query.q);

      if (termo.length < TAMANHO_MINIMO) {
        return res.status(400).json({
          erro: 'Informe um assunto com pelo menos 2 caracteres para pesquisar.',
        });
      }

      const tipos = normalizarLista(req.query.tipos, TIPOS_VALIDOS);
      const areas = normalizarLista(req.query.areas, AREAS_VALIDAS);
      const niveis = normalizarLista(req.query.niveis, NIVEIS_VALIDOS);

      const resultado = await PesquisaService.buscar({ termo, tipos, areas, niveis });

      return res.status(200).json({
        consulta: resultado.consulta,
        tipos: resultado.tipos,
        areas: resultado.areas,
        niveis: resultado.niveis,
        resultados: resultado.resultados,
        avisos: resultado.avisos,
        total: resultado.total,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = PesquisaController;
