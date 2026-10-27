(function () {
  'use strict';

  const CHAVE_HISTORICO = 'focus_stt_historico_pesquisa';
  const HISTORICO_PADRAO = ['Análise Sintática', 'Equação do 2º Grau', 'Revolução Industrial'];

  const PERGUNTAS_REVISAO = [
    {
      enunciado: 'Qual hábito mais ajuda a fixar um conteúdo estudado?',
      alternativas: [
        'Revisar o conteúdo em intervalos regulares',
        'Ler o material uma única vez antes da prova',
        'Estudar apenas na véspera da avaliação',
        'Copiar o texto sem tentar entender',
      ],
      correta: 0,
      explicacao: 'A revisão espaçada fortalece a memória e melhora a retenção do conteúdo.',
    },
    {
      enunciado: 'Ao fazer um quiz, o objetivo principal é:',
      alternativas: [
        'Decorar apenas as respostas corretas',
        'Identificar o que você já sabe e o que precisa revisar',
        'Terminar o mais rápido possível',
        'Comparar sua nota com a dos colegas',
      ],
      correta: 1,
      explicacao: 'O quiz é uma ferramenta de diagnóstico: ele mostra os pontos fortes e as lacunas.',
    },
    {
      enunciado: 'O que fazer ao errar uma questão?',
      alternativas: [
        'Ignorar o erro e seguir para a próxima',
        'Guardar a resposta correta sem entender',
        'Entender o motivo do erro e revisar o conteúdo',
        'Refazer o quiz até acertar por sorte',
      ],
      correta: 2,
      explicacao: 'Compreender o erro é o passo mais importante para aprender de verdade.',
    },
    {
      enunciado: 'Qual técnica ajuda a organizar os estudos?',
      alternativas: [
        'Estudar todas as matérias ao mesmo tempo, sem planejamento',
        'Criar um cronograma com metas realistas',
        'Estudar somente o que já domina',
        'Deixar o celular sempre por perto',
      ],
      correta: 1,
      explicacao: 'Um cronograma ajuda a distribuir o tempo e a manter a constância.',
    },
    {
      enunciado: 'Antes de iniciar uma revisão, é recomendável:',
      alternativas: [
        'Definir um objetivo claro para o estudo',
        'Começar sem saber o que precisa revisar',
        'Estudar por muitas horas sem pausas',
        'Ler tudo novamente sem fazer anotações',
      ],
      correta: 0,
      explicacao: 'Um objetivo claro direciona o estudo e torna a revisão mais eficiente.',
    },
  ];

  const TEMAS = [
    {
      chaves: ['análise sintática', 'analise sintatica', 'sintaxe'],
      materia: 'Português',
      detalhes: 'Revise sujeito, predicado, complementos verbais e funções sintáticas.',
      perguntas: [
        {
          enunciado: 'Na oração “O aluno leu o livro”, qual é o sujeito?',
          alternativas: ['O aluno', 'leu', 'o livro', 'livro'],
          correta: 0,
          explicacao: 'O sujeito é o termo sobre o qual se declara algo: “O aluno”.',
        },
        {
          enunciado: 'Em “Maria comprou flores”, qual termo é o objeto direto?',
          alternativas: ['Maria', 'comprou', 'flores', 'Não há objeto direto'],
          correta: 2,
          explicacao: '“Flores” completa o verbo comprar sem preposição obrigatória.',
        },
        {
          enunciado: 'Em “O dia está quente”, qual é o predicado?',
          alternativas: ['O dia', 'está quente', 'quente', 'dia'],
          correta: 1,
          explicacao: 'O predicado é tudo o que se declara sobre o sujeito: “está quente”.',
        },
        {
          enunciado: 'Na frase “Ela viajou ontem”, o termo “ontem” é:',
          alternativas: [
            'Sujeito',
            'Objeto direto',
            'Adjunto adverbial de tempo',
            'Predicativo do sujeito',
          ],
          correta: 2,
          explicacao: '“Ontem” indica circunstância de tempo, portanto é adjunto adverbial.',
        },
        {
          enunciado: 'Um verbo transitivo direto é aquele que:',
          alternativas: [
            'Não precisa de complemento',
            'Se liga ao complemento sem preposição obrigatória',
            'Sempre exige preposição antes do complemento',
            'Indica sempre ação no passado',
          ],
          correta: 1,
          explicacao: 'O objeto direto liga-se ao verbo sem preposição obrigatória.',
        },
      ],
    },
    {
      chaves: ['crase'],
      materia: 'Português',
      detalhes: 'Pratique as regras do acento grave e os casos em que a crase não ocorre.',
      perguntas: [
        {
          enunciado: 'A crase é a fusão de:',
          alternativas: [
            'Preposição “a” + artigo “a”',
            'Artigo “a” + pronome “a”',
            'Preposição “a” + advérbio “a”',
            'Duas preposições “a”',
          ],
          correta: 0,
          explicacao: 'A crase é a contração da preposição “a” com o artigo “a”.',
        },
        {
          enunciado: 'Em qual frase a crase está correta?',
          alternativas: ['Vou à pé.', 'Vou à escola.', 'Vou à estudar.', 'Vou à ele.'],
          correta: 1,
          explicacao: '“Vou à escola” = vou a + a escola. Há preposição e artigo feminino.',
        },
        {
          enunciado: 'Antes de palavra masculina, em regra:',
          alternativas: [
            'Usa-se sempre crase',
            'Não se usa crase',
            'Usa-se crase apenas no plural',
            'Usa-se crase quando a palavra é própria',
          ],
          correta: 1,
          explicacao: 'Como não há artigo feminino, não há fusão e, portanto, não há crase.',
        },
        {
          enunciado: 'Em “Entreguei o livro à professora”, a crase ocorre porque:',
          alternativas: [
            'O verbo exige dois complementos',
            'Há preposição “a” + artigo “a” antes de substantivo feminino',
            'O substantivo está no plural',
            'A frase está no futuro',
          ],
          correta: 1,
          explicacao: 'O verbo entregar pede preposição “a”, e “professora” admite artigo “a”.',
        },
        {
          enunciado: 'Qual frase está INCORRETA quanto ao uso da crase?',
          alternativas: [
            'Assisti à peça ontem.',
            'Refiro-me àquela aluna.',
            'Comecei à estudar.',
            'Fui à feira.',
          ],
          correta: 2,
          explicacao: 'Não se usa crase antes de verbo. O correto é “Comecei a estudar”.',
        },
      ],
    },
    {
      chaves: ['equação do 2º grau', 'equação do 2o grau', 'equação quadrática', 'função quadrática'],
      materia: 'Matemática',
      detalhes: 'Resolva equações quadráticas, calcule o discriminante e interprete parábolas.',
      perguntas: [
        {
          enunciado: 'A forma geral de uma equação do 2º grau é:',
          alternativas: [
            'ax + b = 0, com a ≠ 0',
            'ax² + bx + c = 0, com a ≠ 0',
            'ax³ + bx² + c = 0',
            'a² + b² = c²',
          ],
          correta: 1,
          explicacao: 'Uma equação do 2º grau tem a forma ax² + bx + c = 0, com a diferente de zero.',
        },
        {
          enunciado: 'O discriminante (Δ) é calculado por:',
          alternativas: ['b² − 4ac', '−b + 2a', '2a / b', 'a² − 4bc'],
          correta: 0,
          explicacao: 'A fórmula do discriminante é Δ = b² − 4ac.',
        },
        {
          enunciado: 'Se Δ < 0, a equação do 2º grau:',
          alternativas: [
            'Possui duas raízes reais diferentes',
            'Possui uma única raiz real',
            'Não possui raízes reais',
            'Possui infinitas raízes',
          ],
          correta: 2,
          explicacao: 'Com discriminante negativo, não há raízes reais.',
        },
        {
          enunciado: 'A fórmula de Bhaskara é:',
          alternativas: ['x = (−b ± √Δ) / 2a', 'x = (b ± √Δ) / a', 'x = (−b ± Δ) / 2', 'x = b² − 4ac'],
          correta: 0,
          explicacao: 'Bhaskara: x = (−b ± √Δ) / 2a.',
        },
        {
          enunciado: 'O gráfico de uma função quadrática é:',
          alternativas: ['Uma reta', 'Uma parábola', 'Uma circunferência', 'Uma hipérbole'],
          correta: 1,
          explicacao: 'A função do 2º grau tem como gráfico uma parábola.',
        },
        {
          enunciado: 'A coordenada x do vértice da parábola é dada por:',
          alternativas: ['−b / 2a', 'b / a', '−Δ / 4a', '2a / b'],
          correta: 0,
          explicacao: 'A abscissa do vértice é x = −b / 2a.',
        },
      ],
    },
    {
      chaves: ['funções afins', 'função afim', 'funcoes afins', 'funcao afim'],
      materia: 'Matemática',
      detalhes: 'Estude taxa de variação, coeficientes e o gráfico da função do 1º grau.',
      perguntas: [
        {
          enunciado: 'A lei de formação de uma função afim é:',
          alternativas: ['f(x) = ax + b', 'f(x) = ax² + bx + c', 'f(x) = a / x', 'f(x) = aˣ'],
          correta: 0,
          explicacao: 'A função afim é definida por f(x) = ax + b, com a ≠ 0.',
        },
        {
          enunciado: 'Na função f(x) = ax + b, o coeficiente “a” indica:',
          alternativas: [
            'O ponto em que o gráfico corta o eixo y',
            'A taxa de variação (inclinação da reta)',
            'O valor máximo da função',
            'A raiz da função',
          ],
          correta: 1,
          explicacao: 'O coeficiente angular “a” mede a variação de y para cada variação de x.',
        },
        {
          enunciado: 'Se a > 0, a função afim é:',
          alternativas: ['Crescente', 'Decrescente', 'Constante', 'Quadrática'],
          correta: 0,
          explicacao: 'Com coeficiente angular positivo, a função é crescente.',
        },
        {
          enunciado: 'Se b = 0, a função afim é chamada de:',
          alternativas: ['Constante', 'Linear', 'Quadrática', 'Exponencial'],
          correta: 1,
          explicacao: 'Com b = 0, f(x) = ax, que é uma função linear.',
        },
        {
          enunciado: 'O gráfico de uma função afim é:',
          alternativas: ['Uma reta', 'Uma parábola', 'Uma curva exponencial', 'Uma circunferência'],
          correta: 0,
          explicacao: 'A função do 1º grau tem como gráfico uma reta.',
        },
      ],
    },
    {
      chaves: ['revolução industrial', 'revolucao industrial'],
      materia: 'História',
      detalhes: 'Revise as transformações econômicas e sociais iniciadas na Inglaterra do século XVIII.',
      perguntas: [
        {
          enunciado: 'A Revolução Industrial teve início em qual país?',
          alternativas: ['França', 'Inglaterra', 'Alemanha', 'Estados Unidos'],
          correta: 1,
          explicacao: 'A Inglaterra reunia condições econômicas e tecnológicas para iniciar o processo.',
        },
        {
          enunciado: 'Em qual século começou a Primeira Revolução Industrial?',
          alternativas: ['Século XVI', 'Século XVII', 'Século XVIII', 'Século XX'],
          correta: 2,
          explicacao: 'A Primeira Revolução Industrial começou no século XVIII.',
        },
        {
          enunciado: 'Qual invenção foi marcante na Primeira Revolução Industrial?',
          alternativas: ['Máquina a vapor', 'Internet', 'Telefone celular', 'Avião'],
          correta: 0,
          explicacao: 'A máquina a vapor impulsionou a mecanização da produção.',
        },
        {
          enunciado: 'Qual fonte de energia foi central na Primeira Revolução Industrial?',
          alternativas: ['Petróleo', 'Carvão mineral', 'Energia nuclear', 'Energia solar'],
          correta: 1,
          explicacao: 'O carvão mineral alimentou as máquinas a vapor.',
        },
        {
          enunciado: 'Uma consequência social da Revolução Industrial foi:',
          alternativas: [
            'O fim do trabalho assalariado',
            'O crescimento das cidades e da classe operária',
            'A redução da produção industrial',
            'O retorno ao feudalismo',
          ],
          correta: 1,
          explicacao: 'A industrialização atraiu trabalhadores para as cidades e formou a classe operária.',
        },
        {
          enunciado: 'A Segunda Revolução Industrial foi marcada pelo uso de:',
          alternativas: [
            'Eletricidade e petróleo',
            'Apenas tração animal',
            'Máquinas a vapor e carvão apenas',
            'Energia nuclear e internet',
          ],
          correta: 0,
          explicacao: 'A Segunda Revolução Industrial destacou-se pela eletricidade e pelo petróleo.',
        },
      ],
    },
    {
      chaves: ['fotossíntese', 'fotossintese'],
      materia: 'Ciências',
      detalhes: 'Entenda como as plantas produzem energia a partir da luz solar.',
      perguntas: [
        {
          enunciado: 'Em qual organela ocorre a fotossíntese?',
          alternativas: ['Mitocôndria', 'Cloroplasto', 'Núcleo', 'Ribossomo'],
          correta: 1,
          explicacao: 'A fotossíntese ocorre nos cloroplastos, que contêm clorofila.',
        },
        {
          enunciado: 'Qual pigmento capta a energia da luz?',
          alternativas: ['Hemoglobina', 'Clorofila', 'Melanina', 'Insulina'],
          correta: 1,
          explicacao: 'A clorofila é o pigmento responsável por captar a luz.',
        },
        {
          enunciado: 'Na fotossíntese, a planta absorve:',
          alternativas: [
            'Gás carbônico e água',
            'Oxigênio e glicose',
            'Nitrogênio e sais minerais apenas',
            'Gás carbônico e oxigênio',
          ],
          correta: 0,
          explicacao: 'A planta utiliza gás carbônico e água para produzir glicose.',
        },
        {
          enunciado: 'Quais são os produtos da fotossíntese?',
          alternativas: [
            'Glicose e oxigênio',
            'Gás carbônico e água',
            'Apenas água',
            'Apenas gás carbônico',
          ],
          correta: 0,
          explicacao: 'A fotossíntese produz glicose (energia) e libera oxigênio.',
        },
        {
          enunciado: 'A fonte de energia para a fotossíntese é:',
          alternativas: ['A luz solar', 'O solo', 'O oxigênio', 'O gás carbônico'],
          correta: 0,
          explicacao: 'A luz solar fornece a energia necessária para as reações da fotossíntese.',
        },
      ],
    },
  ];

  const PALAVRAS_MATERIA = [
    {
      materia: 'Matemática',
      termos: ['matemática', 'matematica', 'equação', 'equacao', 'função', 'funcao', 'álgebra', 'algebra', 'geometria', 'trigonometria', 'cálculo', 'calculo', 'bhaskara', 'número', 'numero'],
    },
    {
      materia: 'Português',
      termos: ['português', 'portugues', 'gramática', 'gramatica', 'sintaxe', 'crase', 'literatura', 'redação', 'redacao', 'verbo', 'regência', 'regencia', 'ortografia'],
    },
    {
      materia: 'História',
      termos: ['história', 'historia', 'revolução', 'revolucao', 'guerra', 'império', 'imperio', 'colonial', 'industrial', 'ditadura', 'civilização', 'civilizacao'],
    },
    {
      materia: 'Geografia',
      termos: ['geografia', 'clima', 'relevo', 'população', 'populacao', 'globalização', 'globalizacao', 'urbano', 'bioma', 'oceano', 'continente'],
    },
    {
      materia: 'Ciências',
      termos: ['ciências', 'ciencias', 'biologia', 'física', 'fisica', 'química', 'quimica', 'célula', 'celula', 'átomo', 'atomo', 'ecologia', 'genética', 'genetica', 'fotossíntese', 'fotossintese', 'corpo humano'],
    },
  ];

  const PERGUNTAS_POR_MATERIA = {
    Matemática: [
      {
        enunciado: 'Qual é o valor de 7 × 8?',
        alternativas: ['54', '56', '64', '48'],
        correta: 1,
        explicacao: '7 × 8 = 56.',
      },
      {
        enunciado: 'A raiz quadrada de 81 é:',
        alternativas: ['8', '9', '7', '11'],
        correta: 1,
        explicacao: '9 × 9 = 81, então √81 = 9.',
      },
      {
        enunciado: 'Em uma função f(x) = 2x + 3, o valor de f(4) é:',
        alternativas: ['8', '10', '11', '14'],
        correta: 2,
        explicacao: 'f(4) = 2 × 4 + 3 = 8 + 3 = 11.',
      },
      {
        enunciado: 'A soma dos ângulos internos de um triângulo é:',
        alternativas: ['90°', '180°', '270°', '360°'],
        correta: 1,
        explicacao: 'Em qualquer triângulo, a soma dos ângulos internos é 180°.',
      },
      {
        enunciado: 'Qual é a área de um retângulo de 5 cm por 3 cm?',
        alternativas: ['8 cm²', '15 cm²', '16 cm²', '30 cm²'],
        correta: 1,
        explicacao: 'Área do retângulo = base × altura = 5 × 3 = 15 cm².',
      },
    ],
    Português: [
      {
        enunciado: 'Qual palavra é um substantivo?',
        alternativas: ['Correr', 'Cadeira', 'Rapidamente', 'Bonito'],
        correta: 1,
        explicacao: '“Cadeira” nomeia um objeto, portanto é substantivo.',
      },
      {
        enunciado: 'Em “Ela corre rapidamente”, o termo “rapidamente” é:',
        alternativas: ['Adjetivo', 'Advérbio', 'Substantivo', 'Pronome'],
        correta: 1,
        explicacao: '“Rapidamente” modifica o verbo, indicando circunstância de modo.',
      },
      {
        enunciado: 'Qual frase está de acordo com a norma padrão?',
        alternativas: [
          'Fazem dois anos que ele partiu.',
          'Faz dois anos que ele partiu.',
          'Fazem dois ano que ele partiu.',
          'Faz dois anos que ele partir.',
        ],
        correta: 1,
        explicacao: 'O verbo “fazer” indicando tempo decorrido fica no singular.',
      },
      {
        enunciado: 'O antônimo de “generoso” é:',
        alternativas: ['Bondoso', 'Egoísta', 'Solidário', 'Gentil'],
        correta: 1,
        explicacao: '“Egoísta” é o contrário de “generoso”.',
      },
      {
        enunciado: 'Qual é o plural de “cidadão”?',
        alternativas: ['Cidadões', 'Cidadãos', 'Cidadãs', 'Cidadans'],
        correta: 1,
        explicacao: 'O plural de “cidadão” é “cidadãos”.',
      },
    ],
    História: [
      {
        enunciado: 'Quem proclamou a independência do Brasil?',
        alternativas: ['Dom Pedro II', 'Dom Pedro I', 'Tiradentes', 'Marechal Deodoro'],
        correta: 1,
        explicacao: 'Dom Pedro I proclamou a independência em 7 de setembro de 1822.',
      },
      {
        enunciado: 'A Revolução Francesa começou em:',
        alternativas: ['1789', '1822', '1914', '1945'],
        correta: 0,
        explicacao: 'A Revolução Francesa teve início em 1789.',
      },
      {
        enunciado: 'Qual civilização construiu as pirâmides de Gizé?',
        alternativas: ['Grega', 'Romana', 'Egípcia', 'Maia'],
        correta: 2,
        explicacao: 'As pirâmides de Gizé foram construídas no Antigo Egito.',
      },
      {
        enunciado: 'O período da ditadura militar no Brasil iniciou-se em:',
        alternativas: ['1930', '1945', '1964', '1985'],
        correta: 2,
        explicacao: 'A ditadura militar brasileira começou em 1964.',
      },
      {
        enunciado: 'A queda do Muro de Berlim ocorreu em:',
        alternativas: ['1979', '1985', '1989', '1991'],
        correta: 2,
        explicacao: 'O Muro de Berlim caiu em 1989.',
      },
    ],
    Geografia: [
      {
        enunciado: 'Qual é o maior oceano do planeta?',
        alternativas: ['Atlântico', 'Índico', 'Pacífico', 'Ártico'],
        correta: 2,
        explicacao: 'O Oceano Pacífico é o maior e mais profundo oceano.',
      },
      {
        enunciado: 'Qual bioma brasileiro é conhecido pela maior biodiversidade?',
        alternativas: ['Caatinga', 'Pampa', 'Amazônia', 'Cerrado'],
        correta: 2,
        explicacao: 'A Amazônia abriga a maior biodiversidade entre os biomas brasileiros.',
      },
      {
        enunciado: 'A linha imaginária que divide a Terra em hemisférios norte e sul é:',
        alternativas: ['Trópico de Câncer', 'Meridiano de Greenwich', 'Equador', 'Trópico de Capricórnio'],
        correta: 2,
        explicacao: 'A Linha do Equador divide a Terra em hemisférios norte e sul.',
      },
      {
        enunciado: 'Qual é o rio mais extenso do Brasil?',
        alternativas: ['São Francisco', 'Paraná', 'Amazonas', 'Tietê'],
        correta: 2,
        explicacao: 'O Rio Amazonas é o mais extenso e volumoso do Brasil.',
      },
      {
        enunciado: 'Qual é a capital do Brasil?',
        alternativas: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'],
        correta: 2,
        explicacao: 'Brasília é a capital federal do Brasil desde 1960.',
      },
    ],
    Ciências: [
      {
        enunciado: 'Qual é a unidade básica da vida?',
        alternativas: ['Átomo', 'Célula', 'Órgão', 'Tecido'],
        correta: 1,
        explicacao: 'A célula é a menor unidade estrutural e funcional dos seres vivos.',
      },
      {
        enunciado: 'Qual gás as plantas absorvem na fotossíntese?',
        alternativas: ['Oxigênio', 'Nitrogênio', 'Gás carbônico', 'Hidrogênio'],
        correta: 2,
        explicacao: 'As plantas absorvem gás carbônico (CO₂) para realizar a fotossíntese.',
      },
      {
        enunciado: 'Qual é o planeta mais próximo do Sol?',
        alternativas: ['Vênus', 'Terra', 'Marte', 'Mercúrio'],
        correta: 3,
        explicacao: 'Mercúrio é o planeta mais próximo do Sol.',
      },
      {
        enunciado: 'Qual órgão é responsável por bombear o sangue pelo corpo?',
        alternativas: ['Pulmão', 'Fígado', 'Coração', 'Rim'],
        correta: 2,
        explicacao: 'O coração bombeia o sangue para todo o organismo.',
      },
      {
        enunciado: 'A água ferver a 100 °C ao nível do mar é um exemplo de:',
        alternativas: ['Ponto de fusão', 'Ponto de ebulição', 'Densidade', 'Solubilidade'],
        correta: 1,
        explicacao: 'A temperatura em que a água passa do estado líquido para o gasoso é o ponto de ebulição.',
      },
    ],
    Revisão: PERGUNTAS_REVISAO,
  };

  const container = document.getElementById('quizContainer');
  if (!container) return;

  let quizAtual = null;

  function criarElemento(tag, classe, conteudo) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (conteudo !== undefined && conteudo !== null) elemento.textContent = conteudo;
    return elemento;
  }

  function chaveHistorico() {
    return typeof FocusConta !== 'undefined' && FocusConta.chave
      ? FocusConta.chave(CHAVE_HISTORICO)
      : CHAVE_HISTORICO;
  }

  function lerHistorico() {
    try {
      const bruto = localStorage.getItem(chaveHistorico());
      const guardado = bruto ? JSON.parse(bruto) : [];
      if (Array.isArray(guardado)) {
        return guardado.filter((item) => typeof item === 'string' && item.trim());
      }
    } catch (err) {
      // armazenamento indisponível
    }
    return [];
  }

  function normalizar(termo) {
    return termo.toLowerCase().trim();
  }

  function encontrarTema(termo) {
    const normalizado = normalizar(termo);
    return TEMAS.find((tema) =>
      tema.chaves.some((chave) => normalizado === chave || normalizado.indexOf(chave) !== -1)
    );
  }

  function materiaDoTermo(termo) {
    const normalizado = normalizar(termo);
    const encontrada = PALAVRAS_MATERIA.find((grupo) =>
      grupo.termos.some((palavra) => normalizado.indexOf(palavra) !== -1)
    );
    return encontrada ? encontrada.materia : 'Revisão';
  }

  function dadosDoQuiz(termo) {
    const tema = encontrarTema(termo);

    if (tema) {
      return {
        materia: tema.materia,
        titulo: `Quiz: ${termo}`,
        detalhes: tema.detalhes,
        perguntas: tema.perguntas,
      };
    }

    const materia = materiaDoTermo(termo);
    const perguntas = PERGUNTAS_POR_MATERIA[materia] || PERGUNTAS_REVISAO;

    return {
      materia,
      titulo: `Quiz: ${termo}`,
      detalhes: materia === 'Revisão'
        ? `Perguntas de revisão geral para ajudar você a estudar "${termo}".`
        : `Quiz de revisão de ${materia} com base na sua pesquisa sobre "${termo}".`,
      perguntas: perguntas || PERGUNTAS_REVISAO,
    };
  }

  function criarCard(termo) {
    const dados = dadosDoQuiz(termo);

    const card = criarElemento('div', 'quiz-box-card');

    const info = criarElemento('div', 'quiz-info-left');
    info.appendChild(criarElemento('span', 'subject-tag', dados.materia));
    info.appendChild(criarElemento('h2', null, dados.titulo));
    info.appendChild(criarElemento('p', null, dados.detalhes));
    info.appendChild(
      criarElemento('p', 'quiz-meta', `${dados.perguntas.length} perguntas de múltipla escolha`)
    );

    const acoes = criarElemento('div', 'quiz-card-acoes');

    const iniciar = criarElemento('button', 'btn-start-quiz', 'Iniciar Quiz');
    iniciar.type = 'button';
    iniciar.addEventListener('click', () => iniciarQuiz(termo));

    const revisar = criarElemento('a', 'btn-secundario', 'Revisar assunto');
    revisar.href = `pesquisa.html?q=${encodeURIComponent(termo)}`;

    acoes.appendChild(iniciar);
    acoes.appendChild(revisar);

    card.appendChild(info);
    card.appendChild(acoes);

    return card;
  }

  function carregarQuizzesCustomizados() {
    const historico = lerHistorico();
    const termos = historico.length ? historico : HISTORICO_PADRAO;

    quizAtual = null;
    container.textContent = '';

    if (!termos.length) {
      const mensagem = criarElemento(
        'div',
        'no-history-msg',
        'Nenhum termo pesquisado recentemente. Volte à barra de pesquisa para buscar uma matéria!'
      );
      container.appendChild(mensagem);
      return;
    }

    termos.forEach((termo) => container.appendChild(criarCard(termo)));
  }

  function iniciarQuiz(termo) {
    const dados = dadosDoQuiz(termo);

    quizAtual = {
      termo,
      dados,
      indice: 0,
      acertos: 0,
      respondida: false,
    };

    renderizarPergunta();
  }

  function renderizarPergunta() {
    const dados = quizAtual.dados;
    const pergunta = dados.perguntas[quizAtual.indice];
    quizAtual.respondida = false;

    container.textContent = '';

    const painel = criarElemento('section', 'quiz-panel');

    const topo = criarElemento('div', 'quiz-panel-topo');
    const voltar = criarElemento('button', 'quiz-voltar', '← Voltar aos quizzes');
    voltar.type = 'button';
    voltar.addEventListener('click', carregarQuizzesCustomizados);

    const progresso = criarElemento(
      'span',
      'quiz-progresso',
      `Pergunta ${quizAtual.indice + 1} de ${dados.perguntas.length}`
    );

    topo.appendChild(voltar);
    topo.appendChild(progresso);
    painel.appendChild(topo);

    painel.appendChild(criarElemento('span', 'subject-tag', dados.materia));
    painel.appendChild(criarElemento('h2', 'quiz-tema', dados.titulo));
    painel.appendChild(criarElemento('p', 'quiz-enunciado', pergunta.enunciado));

    const opcoes = criarElemento('div', 'quiz-opcoes');
    const botoes = [];

    pergunta.alternativas.forEach((alternativa, indice) => {
      const botao = criarElemento('button', 'quiz-opcao', alternativa);
      botao.type = 'button';
      botao.addEventListener('click', () => responder(indice, botoes, pergunta, feedback, proximo));
      botoes.push(botao);
      opcoes.appendChild(botao);
    });

    painel.appendChild(opcoes);

    const feedback = criarElemento('div', 'quiz-feedback');
    feedback.setAttribute('role', 'status');
    painel.appendChild(feedback);

    const acoes = criarElemento('div', 'quiz-acoes');
    const proximo = criarElemento('button', 'btn-start-quiz', 'Próxima pergunta');
    proximo.type = 'button';
    proximo.hidden = true;
    proximo.addEventListener('click', () => {
      if (quizAtual.indice < quizAtual.dados.perguntas.length - 1) {
        quizAtual.indice += 1;
        renderizarPergunta();
      } else {
        mostrarResultado();
      }
    });
    acoes.appendChild(proximo);
    painel.appendChild(acoes);

    container.appendChild(painel);

    if (botoes.length) botoes[0].focus();
  }

  function responder(escolhida, botoes, pergunta, feedback, proximo) {
    if (quizAtual.respondida) return;
    quizAtual.respondida = true;

    const acertou = escolhida === pergunta.correta;
    if (acertou) quizAtual.acertos += 1;

    botoes.forEach((botao, indice) => {
      botao.disabled = true;
      if (indice === pergunta.correta) botao.classList.add('correta');
      else if (indice === escolhida) botao.classList.add('incorreta');
    });

    feedback.textContent = `${acertou ? 'Resposta correta! ' : 'Resposta incorreta. '}${pergunta.explicacao}`;
    feedback.classList.add('visivel', acertou ? 'acerto' : 'erro');

    proximo.hidden = false;
    proximo.textContent =
      quizAtual.indice === quizAtual.dados.perguntas.length - 1
        ? 'Ver resultado'
        : 'Próxima pergunta';
    proximo.focus();
  }

  function mostrarResultado() {
    const dados = quizAtual.dados;
    const total = dados.perguntas.length;
    const acertos = quizAtual.acertos;
    const percentual = Math.round((acertos / total) * 100);

    let mensagem = 'Não desanime! Revise o assunto e refaça o quiz.';
    if (percentual === 100) {
      mensagem = 'Excelente! Você dominou o assunto.';
    } else if (percentual >= 70) {
      mensagem = 'Muito bem! Continue revisando os pontos que errou.';
    } else if (percentual >= 50) {
      mensagem = 'Bom começo! Vale revisar o conteúdo e tentar novamente.';
    }

    container.textContent = '';

    const painel = criarElemento('section', 'quiz-panel quiz-resultado');
    painel.appendChild(criarElemento('span', 'subject-tag', dados.materia));
    painel.appendChild(criarElemento('h2', null, 'Resultado do quiz'));
    painel.appendChild(criarElemento('p', 'quiz-resultado-tema', dados.titulo));

    const placar = criarElemento('p', 'quiz-placar', `${acertos} de ${total} acertos`);
    painel.appendChild(placar);
    painel.appendChild(criarElemento('div', 'quiz-percentual', `${percentual}%`));
    painel.appendChild(criarElemento('p', 'quiz-resultado-mensagem', mensagem));

    const acoes = criarElemento('div', 'quiz-resultado-acoes');

    const refazer = criarElemento('button', 'btn-start-quiz', 'Refazer quiz');
    refazer.type = 'button';
    refazer.addEventListener('click', () => iniciarQuiz(quizAtual.termo));

    const voltar = criarElemento('button', 'btn-secundario', 'Voltar aos quizzes');
    voltar.type = 'button';
    voltar.addEventListener('click', carregarQuizzesCustomizados);

    const revisar = criarElemento('a', 'btn-secundario', 'Revisar na pesquisa');
    revisar.href = `pesquisa.html?q=${encodeURIComponent(quizAtual.termo)}`;

    acoes.appendChild(refazer);
    acoes.appendChild(voltar);
    acoes.appendChild(revisar);
    painel.appendChild(acoes);

    container.appendChild(painel);
    refazer.focus();
  }

  window.addEventListener('storage', (evento) => {
    if (quizAtual) return;
    if (!evento.key || evento.key === chaveHistorico()) {
      carregarQuizzesCustomizados();
    }
  });

  carregarQuizzesCustomizados();
})();
