// Conteúdo institucional do Espaço Cultura no Beco.
// Fonte: Portfólio Institucional (out/2026), fornecido pela coordenação.

export const NOME = 'Espaço Cultura no Beco'
export const RAZAO_SOCIAL = 'Associação Cultural Becos e Vielas'
export const CNPJ = '30.060.223/0001-05'

export const LEMA = 'Cultura é encontro, pertencimento e transformação.'
export const SUBTITULO = 'Cultura, formação, convivência e transformação social'

export const MISSAO =
  'Promover e valorizar a diversidade cultural, proporcionando acesso igualitário, inclusivo e transformador às expressões artísticas e manifestações culturais. Buscamos fortalecer a identidade cultural da comunidade, estimulando a criatividade, o diálogo intercultural e a coesão social.'

export const VISAO =
  'Uma sociedade onde a cultura seja reconhecida como elemento essencial para o desenvolvimento humano e o progresso social, em que todas as comunidades tenham acesso e participação ativa na cena cultural, valorizando e transmitindo seus patrimônios às gerações futuras.'

export const VALORES = [
  { nome: 'Diversidade', texto: 'Valorizamos e respeitamos a multiplicidade de expressões culturais, fundamentais na construção da identidade.' },
  { nome: 'Inclusão', texto: 'Acesso igualitário às oportunidades culturais, independentemente de origem, idade, gênero ou condição social.' },
  { nome: 'Criatividade', texto: 'Estimulamos a liberdade criativa, a inovação e a experimentação.' },
  { nome: 'Colaboração', texto: 'Parcerias e envolvimento da comunidade na criação cultural, com cocriação e troca de saberes.' },
]

export const IMPACTO = [
  { numero: '2000', rotulo: 'ano em que tudo começou, com a Dona Rosa' },
  { numero: '300', rotulo: 'famílias atendidas' },
  { numero: '1.500', rotulo: 'pessoas participam dos eventos' },
  { numero: '+2.000', rotulo: 'pessoas já beneficiadas' },
]

/** Eixos de atuação; `slug` aponta para a publicação correspondente. */
export const EIXOS = [
  {
    titulo: 'Capoeira Angola e culturas afro-brasileiras',
    texto: 'O carro-chefe do Espaço, com o Grupo de Capoeira Angola Irmãos Guerreiros. Samba de roda, maculelê, dança afro e percussão.',
    slug: 'capoeira-angola',
  },
  {
    titulo: 'Formação, artes e convivência',
    texto: 'Karatê, kickbox, dança afro, teatro, cavaquinho e violão, meditação, percussão, inglês, apoio pedagógico e artes.',
    slug: 'formacao-artes-e-convivencia',
  },
  {
    titulo: 'Programas e ações culturais',
    texto: 'Sarau no Beco, Samba no Beco, o projeto itinerante Cultura nos Becos e as rodas de conversa das mulheres da Travessa Irati.',
    slug: 'rodas-de-conversa-das-mulheres',
  },
  {
    titulo: 'Horta e saberes da comunidade',
    texto: 'Horta Popular Comunidade Irati e oficinas de bioconstrução, tie-dye ecológico, xaropes caseiros e tintas naturais.',
    slug: 'horta-popular-comunidade-irati',
  },
  {
    titulo: 'Ações solidárias',
    texto: 'Páscoa Feliz, Festa das Crianças, Natal Feliz, marmitas, cestas básicas e itens essenciais para a comunidade.',
    slug: 'acoes-solidarias',
  },
]

/** Atividades oferecidas (portfólio). Os horários ficam na tabela de atividades do painel. */
export const ATIVIDADES = [
  'Capoeira Angola',
  'Capoeira Angola para crianças',
  'Samba de roda',
  'Maculelê',
  'Dança afro',
  'Percussão',
  'Karatê',
  'Muay Thai',
  'Kickbox',
  'Teatro',
  'Cavaquinho',
  'Violão',
  'Meditação',
  'Inglês',
  'Apoio pedagógico',
  'Oficina de artes',
  'Rodas de conversa',
]

export const PONTO_DE_CULTURA = {
  texto:
    'Certificado pelo Ministério da Cultura como Ponto de Cultura, conforme a Política Nacional Cultura Viva (Lei nº 13.018/2014).',
  id: '272411',
  certificacao: '25/06/2024',
}

export const PARCEIROS = [
  'Fundação Abrinq',
  'Agência Solano Trindade',
  'ESPM Social',
  'Secretaria de Saúde de Taboão da Serra',
  'Rede Interação',
  'Cities Alliance',
  'Grupo Eparreh',
  'Tertolino Karatê',
  'ONG Ajudar Faz Bem',
]

/** Objetivos de Desenvolvimento Sustentável (ONU) indicados no portfólio. */
export const ODS = [
  { n: 1, cor: '#E5243B', nome: 'Erradicação da pobreza' },
  { n: 2, cor: '#DDA63A', nome: 'Fome zero e agricultura sustentável' },
  { n: 3, cor: '#4C9F38', nome: 'Saúde e bem-estar' },
  { n: 4, cor: '#C5192D', nome: 'Educação de qualidade' },
  { n: 5, cor: '#FF3A21', nome: 'Igualdade de gênero' },
  { n: 10, cor: '#DD1367', nome: 'Redução das desigualdades' },
  { n: 11, cor: '#FD9D24', nome: 'Cidades e comunidades sustentáveis' },
  { n: 16, cor: '#00689D', nome: 'Paz, justiça e instituições eficazes' },
  { n: 17, cor: '#19486A', nome: 'Parcerias e meios de implementação' },
]

export const CRONOLOGIA: { data: string; texto: string; destaque?: boolean }[] = [
  { data: '2000', texto: 'Dona Rosa inicia as festas anuais do Dia das Crianças na favela Irati.', destaque: true },
  { data: '2004', texto: 'Começa o trabalho social e cultural organizado na comunidade.' },
  { data: '01/2012', texto: 'Fundação do Espaço Cultural Becos e Vielas, na garagem da Travessa Irati, 47.' },
  { data: '08/2017', texto: 'Fundação da ONG Espaço Cultural Becos e Vielas.' },
  { data: '11/2018', texto: 'Construção da sede na Travessa Irati, 175, com a Cozinha da Tia Régis, e criação da Horta Popular.' },
  { data: '01/2020', texto: 'Lei Aldir Blanc: finalização da sede e construção da Horta Popular.' },
  { data: '2020–2021', texto: 'Na pandemia, mais de 1 tonelada de alimentos, marmitas e produtos de higiene entregues, com a Agência Solano Trindade.', destaque: true },
  { data: '07/2021', texto: 'Reforma da escada na comunidade Irati.' },
  { data: '09/2021', texto: 'Projeto contemplado pelo ProAC, realizado em 2022.' },
  { data: '10/2022', texto: 'Lei Paulo Gustavo: Cine Becos leva cinema à comunidade em 2023.' },
  { data: '2022–2023', texto: '1º Projeto Coletivo com a Fundação Abrinq, com oficinas de capoeira e teatro.' },
  { data: '04/2023', texto: 'Inauguração da Biblioteca Comunitária da Kebrada e participação no ESPM Social.' },
  { data: '10/2023', texto: 'Construção de um playground na Irati.' },
  { data: '11/2023', texto: 'Construção de uma rampa de acessibilidade para o Espaço.' },
  { data: '01/2024', texto: 'O espaço passa a se chamar Espaço Cultura no Beco, e a horta, Horta Popular Comunidade Irati.' },
  { data: '06/2024', texto: 'Certificação como Ponto de Cultura pelo Ministério da Cultura e 1ª Roda de Conversa das Mulheres da Travessa Irati.', destaque: true },
  { data: '07/2024', texto: 'Primeira troca de faixas de karatê das crianças, com o Tertolino Karatê.' },
  { data: '09/2024', texto: 'Projeto Erê Brincando, com a Fundação Abrinq.' },
  { data: '10/2024', texto: 'Teatro Nino Porcupino com interpretação em Libras e 1ª Feira das Hortas Comunitárias.' },
  { data: '03/2025', texto: '8º Encontro de Angoleiras do Grupo de Capoeira Angola Irmãos Guerreiros.' },
  { data: '04/2025', texto: '2ª Páscoa Solidária no Beco, com mais de 100 crianças, e o espetáculo Jogandança.' },
  { data: '05/2025', texto: 'Criação do projeto itinerante Cultura nos Becos.' },
  { data: '06/2025', texto: 'Campanha de cobertores com a ONG Ajudar Faz Bem e vacinação contra a gripe com a Secretaria de Saúde.' },
  { data: '07/2025', texto: 'Sarau Cultura no Beco e oficina de Batalha de Espada do projeto AFROGEEK.' },
  { data: '08/2025', texto: 'A turma de teatro apresenta a peça autoral “Um Sopro na Sala de Aula” no 1º Festival A Noite do Teatro.' },
  { data: '04/2026', texto: 'Páscoa no Beco reúne a criançada da comunidade.' },
  { data: '08/2026', texto: 'Formação sobre o ECA com a Fundação Abrinq e o coletivo Macaco Vive. Começam a Capoeira Angola para crianças e o Muay Thai.' },
  { data: '11/2026', texto: 'Reconhecimento pela Câmara Municipal como patrimônio cultural e educacional de Taboão da Serra.', destaque: true },
  { data: '01/2027', texto: '2º Angola no Beco celebra os 15 anos do Espaço e da capoeira na Irati.' },
]
