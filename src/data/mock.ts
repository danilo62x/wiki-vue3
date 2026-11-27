import type { Block, Comment, Member, Page, Revision, SeriesPoint, Space } from './types'

// Conjuntos Unsplash curados (IDs já verificados no monorepo).
const IMG: Record<string, string[]> = {
  work: [
    '1497366216548-37526070297c',
    '1497366811353-6870744d04b2',
    '1542744173-8e7e53415bb0',
    '1568992687947-868a62a9f521',
    '1521737711867-e3b97375f902',
    '1504384308090-c894fdcc538d',
    '1560264280-88b68371db39',
    '1486312338219-ce68d2c6f44d',
    '1521791136064-7986c2920216',
    '1560472354-b33ff0c44a43',
    '1516321318423-f06f85e504b3',
    '1600880292203-757bb62b4baf',
  ],
  people: [
    '1500648767791-00dcc994a43e',
    '1494790108377-be9c29b29330',
    '1507003211169-0a1dd7228f2d',
    '1438761681033-6461ffad8d80',
    '1633332755192-727a05c4013d',
    '1573496359142-b8d87734a5a2',
  ],
}

function imgHash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

function imgCategory(seed: string): string {
  const s = seed.toLowerCase()
  if (/author|avatar|member|people|person|profile|staff|team|user/.test(s)) return 'people'
  return 'work'
}

function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`
}

/** URL determinística por seed — capas de espaço e avatares. */
export function wkImage(seed: string, w = 960, h = 640): string {
  const ids = IMG[imgCategory(seed)]
  return unsplash(ids[imgHash('wk-' + seed) % ids.length], w, h)
}

const av = (seed: string) => unsplash(IMG.people[imgHash('wk-av-' + seed) % IMG.people.length], 120, 120)

// As datas são relativas ao dia de hoje para que o cálculo de "página
// desatualizada" continue fazendo sentido em qualquer momento da demonstração.
function daysAgo(days: number, hour = 10): string {
  const d = new Date()
  d.setHours(hour, 0, 0, 0)
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

// ---- Membros ------------------------------------------------------------

export const MEMBERS: Member[] = [
  { id: 1, name: 'Helena Prado', role: 'Gestora de conhecimento', avatar: av('helena') },
  { id: 2, name: 'Rafael Nunes', role: 'Analista de suporte', avatar: av('rafael') },
  { id: 3, name: 'Marina Alves', role: 'Engenheira de plataforma', avatar: av('marina') },
  { id: 4, name: 'Caio Ferraz', role: 'Gerente de produto', avatar: av('caio') },
  { id: 5, name: 'Júlia Sampaio', role: 'Pessoas & Cultura', avatar: av('julia') },
]

// ---- Espaços ------------------------------------------------------------

export const SPACES: Space[] = [
  {
    id: 1,
    slug: 'produto',
    name: 'Produto',
    description:
      'Como o Compêndio funciona por dentro: espaços, páginas, editor de blocos e histórico de versões. É o material que o time de suporte usa para responder e que o cliente lê sozinho.',
    icon: 'package',
    color: '#465fff',
    visibility: 'publico',
    pageCount: 7,
  },
  {
    id: 2,
    slug: 'suporte',
    name: 'Suporte',
    description:
      'Respostas para o que mais chega no atendimento: acesso, cobrança, limites do plano e o que fazer quando algo trava. Escrito para ser lido pelo cliente, sem jargão interno.',
    icon: 'help',
    color: '#12b76a',
    visibility: 'publico',
    pageCount: 5,
  },
  {
    id: 3,
    slug: 'engenharia',
    name: 'Engenharia',
    description:
      'Ambiente local, padrões de API, deploy e o que fazer quando a produção reclama. Espaço interno: nada aqui aparece na central de ajuda pública.',
    icon: 'layers',
    color: '#0ba5ec',
    visibility: 'interno',
    pageCount: 4,
  },
  {
    id: 4,
    slug: 'pessoas',
    name: 'Pessoas & Cultura',
    description:
      'Onboarding, férias, benefícios e os combinados de convivência do time. Espaço interno, revisado a cada semestre por Pessoas & Cultura.',
    icon: 'users',
    color: '#f79009',
    visibility: 'interno',
    pageCount: 3,
  },
]

// ---- Páginas ------------------------------------------------------------

export const PAGES: Page[] = [
  // ===== Espaço 1 — Produto =====
  {
    id: 1,
    slug: 'primeiros-passos',
    title: 'Primeiros passos no Compêndio',
    spaceId: 1,
    parentId: null,
    order: 0,
    excerpt:
      'O caminho da conta recém-criada até a primeira página publicada, sem passar por configuração que não é necessária agora.',
    tags: ['introdução', 'onboarding'],
    status: 'publicada',
    authorId: 1,
    updatedAt: daysAgo(6),
    publishedAt: daysAgo(210),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(30),
    views: 5820,
    helpful: 212,
    notHelpful: 9,
    blocks: [
      {
        type: 'paragraph',
        text: 'O Compêndio guarda em um lugar só aquilo que o time já sabe: procedimentos, decisões, respostas repetidas no chat e o material que o cliente precisa ler sozinho. Esta página cobre o mínimo para sair da conta vazia e publicar algo que já sirva para alguém.',
      },
      { type: 'heading', text: 'Antes de começar' },
      {
        type: 'paragraph',
        text: 'Você precisa de um convite com papel de editor ou administrador. Se ainda estiver como leitor, peça a promoção para quem administra a organização — o botão de nova página só aparece para quem pode escrever.',
      },
      { type: 'heading', text: 'Os três primeiros passos' },
      {
        type: 'list',
        items: [
          'Crie um espaço por assunto grande, não por time. "Suporte" vive mais que "Squad Fênix".',
          'Escreva a primeira página respondendo a uma pergunta real que alguém já fez esta semana.',
          'Publique com o corpo curto e volte depois. Página incompleta publicada vale mais que rascunho perfeito escondido.',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Se a sua organização usa login corporativo, o convite vem pelo provedor de identidade e o primeiro acesso não pede senha.',
      },
      { type: 'heading', text: 'O que evitar no começo' },
      {
        type: 'paragraph',
        text: 'Não recrie a estrutura de pastas do drive. A árvore do Compêndio existe para dar contexto de leitura, não para arquivar arquivo. Dois níveis dão conta de quase tudo: se você precisou de um terceiro, provavelmente o assunto merece um espaço próprio.',
      },
      {
        type: 'quote',
        text: 'A página só existe de verdade quando alguém que não escreveu consegue seguir o passo a passo sem perguntar nada.',
      },
    ],
  },
  {
    id: 2,
    slug: 'criando-um-espaco',
    title: 'Criando um espaço',
    spaceId: 1,
    parentId: 1,
    order: 0,
    excerpt: 'Quando vale abrir um espaço novo, o que cada campo controla e como a visibilidade muda o que o público enxerga.',
    tags: ['espaços', 'configuração'],
    status: 'publicada',
    authorId: 4,
    updatedAt: daysAgo(21),
    publishedAt: daysAgo(198),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(60),
    views: 3140,
    helpful: 128,
    notHelpful: 6,
    blocks: [
      {
        type: 'paragraph',
        text: 'Espaço é a divisão de primeiro nível do Compêndio. Cada espaço tem a própria árvore de páginas, o próprio ícone e a própria regra de visibilidade.',
      },
      { type: 'heading', text: 'Quando criar um espaço novo' },
      {
        type: 'list',
        items: [
          'O assunto tem leitores diferentes dos espaços que já existem.',
          'A visibilidade é diferente: material interno não convive com material público no mesmo espaço.',
          'A árvore atual já passou de quinze páginas de primeiro nível e ninguém acha nada.',
        ],
      },
      { type: 'heading', text: 'Campos do espaço' },
      {
        type: 'table',
        rows: [
          ['Campo', 'Para que serve'],
          ['Nome', 'Aparece na busca, na trilha de navegação e nos cartões da central de ajuda.'],
          ['Ícone e cor', 'Ajudam a identificar o espaço na árvore e nos resultados de busca.'],
          ['Descrição', 'Um parágrafo explicando o que entra e o que não entra ali.'],
          ['Visibilidade', 'Público (aparece na central de ajuda) ou interno (só para quem tem conta).'],
        ],
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Trocar um espaço de público para interno tira todas as páginas dele da central de ajuda na hora. Links já compartilhados passam a pedir login.',
      },
      { type: 'heading', text: 'Permissões' },
      {
        type: 'paragraph',
        text: 'A permissão é herdada do espaço para todas as páginas dele. Não existe página pública dentro de espaço interno: se você precisa publicar uma exceção, mova a página para um espaço público.',
      },
    ],
  },
  {
    id: 3,
    slug: 'convidando-o-time',
    title: 'Convidando o time',
    spaceId: 1,
    parentId: 1,
    order: 1,
    excerpt: 'Os quatro papéis, o que cada um pode fazer e como funciona o convite por e-mail ou por login corporativo.',
    tags: ['equipe', 'permissões'],
    status: 'publicada',
    authorId: 1,
    updatedAt: daysAgo(34),
    publishedAt: daysAgo(190),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(34),
    views: 2470,
    helpful: 96,
    notHelpful: 4,
    blocks: [
      {
        type: 'paragraph',
        text: 'O convite é sempre para a organização inteira; o acesso a cada espaço vem do papel da pessoa e da visibilidade do espaço.',
      },
      { type: 'heading', text: 'Papéis' },
      {
        type: 'table',
        rows: [
          ['Papel', 'O que pode fazer'],
          ['Leitor', 'Lê espaços internos, comenta e vota se a página foi útil.'],
          ['Editor', 'Cria e edita páginas, move na árvore e responde comentários.'],
          ['Revisor', 'Tudo do editor, mais marcar páginas como revisadas e fechar a fila de revisões.'],
          ['Administrador', 'Tudo do revisor, mais criar espaços, convidar pessoas e mexer na cobrança.'],
        ],
      },
      { type: 'heading', text: 'Como convidar' },
      {
        type: 'list',
        items: [
          'Abra Configurações e vá em Organização.',
          'Cole os e-mails separados por vírgula e escolha o papel — dá para convidar em lote com o mesmo papel.',
          'Quem já tem conta entra direto; quem não tem recebe um link para criar a senha.',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Convites expiram em 14 dias. Depois disso o link precisa ser gerado de novo pela mesma tela.',
      },
      {
        type: 'paragraph',
        text: 'Ao remover alguém, as páginas que a pessoa escreveu continuam no lugar e o histórico mantém o nome dela nas versões antigas. Nada é apagado junto com a conta.',
      },
    ],
  },
  {
    id: 4,
    slug: 'editor-de-paginas',
    title: 'Editor de páginas',
    spaceId: 1,
    parentId: null,
    order: 1,
    excerpt: 'Como o corpo é montado em blocos, o que muda entre rascunho, publicada e revisar, e as regras de escrita que o time combinou.',
    tags: ['editor', 'blocos'],
    status: 'publicada',
    authorId: 4,
    updatedAt: daysAgo(4),
    publishedAt: daysAgo(175),
    reviewEveryDays: 120,
    lastReviewedAt: daysAgo(12),
    views: 4310,
    helpful: 174,
    notHelpful: 11,
    blocks: [
      {
        type: 'paragraph',
        text: 'O editor tem três abas: Conteúdo, onde fica o corpo; Publicação, com espaço, pai, tags, status e revisão; e Histórico, com as versões anteriores.',
      },
      { type: 'heading', text: 'Como o corpo é montado' },
      {
        type: 'paragraph',
        text: 'O corpo é uma lista de blocos. Cada bloco tem um tipo, um conteúdo e uma posição. Não existe formatação escondida: o que você vê na lista é exatamente o que vai para a página publicada.',
      },
      {
        type: 'list',
        items: [
          'Blocos de título viram âncoras e alimentam o sumário lateral da página pública.',
          'A ordem dos blocos é a ordem da leitura; mova com as setas ao lado de cada bloco.',
          'Trocar o tipo de um bloco limpa o conteúdo dele — copie o texto antes.',
        ],
      },
      { type: 'heading', text: 'Rascunho, publicada e revisar' },
      {
        type: 'table',
        rows: [
          ['Status', 'Onde aparece', 'Quando usar'],
          ['Rascunho', 'Só na área editorial', 'Ainda está sendo escrita ou depende de uma decisão.'],
          ['Publicada', 'Central de ajuda e busca', 'Pode ser lida por quem tem acesso ao espaço.'],
          ['Revisar', 'Central de ajuda, com aviso', 'O conteúdo ainda serve, mas alguém precisa conferir.'],
        ],
      },
      {
        type: 'callout',
        tone: 'sucesso',
        text: 'Toda vez que você salva, o corpo anterior é guardado como uma versão. Editar sem medo é a ideia: dá para comparar e restaurar depois.',
      },
      { type: 'heading', text: 'Boas práticas de escrita' },
      {
        type: 'list',
        items: [
          'Comece pela resposta. O contexto vem depois, para quem quiser.',
          'Um título a cada duas telas de rolagem — o sumário lateral fica inútil sem títulos.',
          'Escreva o passo com o verbo na frente: "Abra Configurações", não "É necessário que o usuário abra".',
          'Se a página passou de dez minutos de leitura, quebre em uma página filha.',
        ],
      },
    ],
  },
  {
    id: 5,
    slug: 'blocos-disponiveis',
    title: 'Blocos disponíveis',
    spaceId: 1,
    parentId: 4,
    order: 0,
    excerpt: 'Os sete tipos de bloco do editor, com o critério de quando usar cada um e o tom certo para cada destaque.',
    tags: ['editor', 'blocos'],
    status: 'publicada',
    authorId: 1,
    updatedAt: daysAgo(9),
    publishedAt: daysAgo(160),
    reviewEveryDays: 120,
    lastReviewedAt: daysAgo(9),
    views: 3890,
    helpful: 161,
    notHelpful: 7,
    blocks: [
      {
        type: 'paragraph',
        text: 'São sete tipos de bloco. A regra é simples: escolha pelo papel que o conteúdo cumpre na leitura, não pela aparência.',
      },
      { type: 'heading', text: 'Texto' },
      {
        type: 'list',
        items: [
          'Parágrafo — a explicação em si, três a cinco linhas.',
          'Título — divide a página e vira âncora no sumário.',
          'Citação — fala de alguém, decisão registrada em ata ou trecho de contrato.',
        ],
      },
      { type: 'heading', text: 'Estrutura' },
      {
        type: 'list',
        items: [
          'Lista — passos em ordem ou itens que se equivalem.',
          'Tabela — quando existe uma segunda coluna comparando algo. Se só tem uma coluna, é lista.',
          'Código — comando, trecho de configuração ou resposta de API.',
        ],
      },
      { type: 'heading', text: 'Destaques' },
      {
        type: 'paragraph',
        text: 'O bloco de destaque tem quatro tons. Usar o tom certo é o que faz o leitor parar no aviso importante em vez de ignorar todos.',
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Informação: um detalhe útil que não muda o passo a passo.',
      },
      {
        type: 'callout',
        tone: 'sucesso',
        text: 'Sucesso: confirma que deu certo ou aponta o atalho recomendado.',
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Aviso: algo pode dar errado se o passo for pulado, mas dá para desfazer.',
      },
      {
        type: 'callout',
        tone: 'perigo',
        text: 'Perigo: risco de perder dado, expor informação ou derrubar um serviço. Não use por hábito — perde o efeito.',
      },
      { type: 'heading', text: 'Tabelas' },
      {
        type: 'table',
        rows: [
          ['Bloco', 'Bom para', 'Evite quando'],
          ['Lista', 'Passos e enumerações', 'Existe comparação entre colunas'],
          ['Tabela', 'Comparar opções, limites, códigos', 'Mais de quatro colunas no celular'],
          ['Código', 'Comando e resposta literais', 'Texto corrido que só quer parecer técnico'],
        ],
      },
    ],
  },
  {
    id: 6,
    slug: 'atalhos-do-editor',
    title: 'Atalhos do editor',
    spaceId: 1,
    parentId: 4,
    order: 1,
    excerpt: 'Rascunho: a lista de atalhos de teclado do editor, ainda aguardando a revisão do time de produto.',
    tags: ['editor', 'produtividade'],
    status: 'rascunho',
    authorId: 4,
    updatedAt: daysAgo(2),
    publishedAt: daysAgo(2),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(2),
    views: 148,
    helpful: 6,
    notHelpful: 0,
    blocks: [
      {
        type: 'paragraph',
        text: 'Os atalhos abaixo valem dentro do editor de páginas. Ainda estamos conferindo o comportamento no Firefox antes de publicar.',
      },
      { type: 'heading', text: 'Navegação' },
      {
        type: 'table',
        rows: [
          ['Atalho', 'Ação'],
          ['Ctrl + S', 'Salvar a página sem sair da aba atual'],
          ['Ctrl + K', 'Abrir a busca de páginas'],
          ['Alt + ↑ / ↓', 'Mover o bloco selecionado'],
        ],
      },
      { type: 'heading', text: 'Blocos' },
      {
        type: 'table',
        rows: [
          ['Atalho', 'Ação'],
          ['Ctrl + Shift + T', 'Inserir um título'],
          ['Ctrl + Shift + L', 'Inserir uma lista'],
          ['Ctrl + Shift + D', 'Inserir um destaque'],
        ],
      },
      { type: 'callout', tone: 'info', text: 'No macOS, troque Ctrl por ⌘ em todos os atalhos.' },
    ],
  },
  {
    id: 7,
    slug: 'historico-de-versoes',
    title: 'Histórico de versões',
    spaceId: 1,
    parentId: null,
    order: 2,
    excerpt: 'O que é guardado a cada salvamento, como ler a comparação bloco a bloco e o que acontece ao restaurar.',
    tags: ['histórico', 'editor'],
    status: 'publicada',
    authorId: 3,
    updatedAt: daysAgo(16),
    publishedAt: daysAgo(150),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(16),
    views: 2210,
    helpful: 88,
    notHelpful: 3,
    blocks: [
      {
        type: 'paragraph',
        text: 'Cada salvamento guarda o corpo anterior da página junto com quem editou, quando e um resumo curto do que mudou. O histórico fica na terceira aba do editor.',
      },
      { type: 'heading', text: 'O que é guardado' },
      {
        type: 'list',
        items: [
          'O corpo completo em blocos, como estava antes da edição.',
          'Autor e data do salvamento.',
          'O resumo escrito por quem editou — é o que aparece na lista.',
        ],
      },
      { type: 'heading', text: 'Comparar duas versões' },
      {
        type: 'paragraph',
        text: 'Escolha uma versão na lista para comparar com o corpo atual. A comparação é bloco a bloco, sem entrar no nível da palavra: a intenção é achar rápido o que mexeram, não auditar vírgula.',
      },
      {
        type: 'table',
        rows: [
          ['Marca', 'Significado'],
          ['Igual', 'O bloco não mudou entre as duas versões.'],
          ['Alterado', 'O bloco existe nas duas versões com conteúdo diferente.'],
          ['Removido', 'O bloco estava na versão antiga e não está mais.'],
          ['Novo', 'O bloco foi acrescentado depois daquela versão.'],
        ],
      },
      { type: 'heading', text: 'Restaurar' },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Restaurar não apaga nada: o corpo atual vira mais uma entrada no histórico antes da troca. Sempre dá para voltar.',
      },
      {
        type: 'paragraph',
        text: 'Restaurar mexe só no corpo. Título, espaço, página-pai, tags e status continuam como estão — se você também quer voltar esses campos, ajuste na aba de publicação.',
      },
    ],
  },

  // ===== Espaço 2 — Suporte =====
  {
    id: 8,
    slug: 'perguntas-frequentes',
    title: 'Perguntas frequentes',
    spaceId: 2,
    parentId: null,
    order: 0,
    excerpt: 'As dúvidas que mais chegam no atendimento, respondidas em um parágrafo cada.',
    tags: ['faq', 'atendimento'],
    status: 'publicada',
    authorId: 2,
    updatedAt: daysAgo(11),
    publishedAt: daysAgo(220),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(11),
    views: 9640,
    helpful: 402,
    notHelpful: 37,
    blocks: [
      {
        type: 'paragraph',
        text: 'Se a sua dúvida não estiver aqui, use a busca no topo da central ou peça um artigo pela página de contato. A gente lê todos os pedidos e escreve os que se repetem.',
      },
      { type: 'heading', text: 'Quem consegue ver o que eu escrevo?' },
      {
        type: 'paragraph',
        text: 'Depende da visibilidade do espaço. Páginas em espaço público aparecem na central de ajuda para qualquer pessoa com o link; páginas em espaço interno só abrem para quem tem conta na organização e está autenticado.',
      },
      { type: 'heading', text: 'Dá para usar sem internet?' },
      {
        type: 'paragraph',
        text: 'A central de ajuda funciona como aplicativo instalável e mantém em cache as páginas que você já abriu. A área editorial precisa de conexão para salvar — o rascunho local segura o texto até a rede voltar.',
      },
      { type: 'heading', text: 'Como peço um artigo que não existe?' },
      {
        type: 'paragraph',
        text: 'Pela página de contato. Descreva a pergunta com as suas palavras e diga em que situação ela apareceu; isso ajuda mais do que sugerir um título. Pedidos parecidos são agrupados e viram uma página só.',
      },
      { type: 'heading', text: 'Existe limite de páginas?' },
      {
        type: 'paragraph',
        text: 'Não há limite de páginas nem de espaços em nenhum plano. O que muda entre os planos é o número de editores, o tempo de retenção do histórico e o suporte com prazo garantido.',
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'O atendimento humano responde em até um dia útil. Fora do horário comercial, a central de ajuda continua disponível.',
      },
    ],
  },
  {
    id: 9,
    slug: 'recuperar-acesso',
    title: 'Recuperar o acesso à conta',
    spaceId: 2,
    parentId: null,
    order: 1,
    excerpt: 'O que fazer quando a senha não funciona, o e-mail de redefinição não chega ou a conta ficou bloqueada.',
    tags: ['conta', 'acesso'],
    status: 'publicada',
    authorId: 2,
    updatedAt: daysAgo(19),
    publishedAt: daysAgo(205),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(115),
    views: 7310,
    helpful: 288,
    notHelpful: 44,
    blocks: [
      {
        type: 'paragraph',
        text: 'Antes de tudo, confirme em qual endereço você está entrando e se a sua organização usa login corporativo. Com login corporativo, a senha é a da empresa e a redefinição acontece por lá.',
      },
      { type: 'heading', text: 'Esqueci a senha' },
      {
        type: 'list',
        items: [
          'Na tela de entrada, toque em "Esqueci a senha".',
          'Informe o e-mail com que você foi convidado — costuma ser o corporativo.',
          'Abra o link recebido e escolha uma senha nova de pelo menos dez caracteres.',
        ],
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'O link de redefinição vale por 30 minutos e só pode ser usado uma vez. Pedir um novo link invalida o anterior.',
      },
      { type: 'heading', text: 'Não recebi o e-mail' },
      {
        type: 'list',
        items: [
          'Procure por "Compêndio" também na lixeira e no spam.',
          'Confirme com quem administra a conta se o seu e-mail está escrito certo no convite.',
          'Se a empresa filtra remetentes, peça para liberar o domínio de envio das mensagens do sistema.',
        ],
      },
      { type: 'heading', text: 'Conta bloqueada por tentativas' },
      {
        type: 'paragraph',
        text: 'Depois de dez tentativas erradas seguidas, a conta fica bloqueada por 15 minutos. O bloqueio é automático e cai sozinho; não é preciso abrir chamado. Se acontecer com frequência, ative a verificação em duas etapas e troque a senha.',
      },
    ],
  },
  {
    id: 10,
    slug: 'verificacao-em-duas-etapas',
    title: 'Verificação em duas etapas',
    spaceId: 2,
    parentId: 9,
    order: 0,
    excerpt: 'Como ativar o segundo fator, guardar os códigos de recuperação e trocar de celular sem perder o acesso.',
    tags: ['conta', 'segurança'],
    status: 'publicada',
    authorId: 3,
    updatedAt: daysAgo(27),
    publishedAt: daysAgo(180),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(27),
    views: 3020,
    helpful: 133,
    notHelpful: 8,
    blocks: [
      {
        type: 'paragraph',
        text: 'A verificação em duas etapas usa um aplicativo de códigos temporários. Vale para contas com senha própria; quem entra por login corporativo herda o segundo fator da empresa.',
      },
      { type: 'heading', text: 'Ativar' },
      {
        type: 'list',
        items: [
          'Abra Configurações e vá em Perfil.',
          'Toque em ativar a verificação em duas etapas e leia o código com o aplicativo autenticador.',
          'Digite o código de seis dígitos para confirmar o pareamento.',
          'Baixe os códigos de recuperação antes de fechar a tela.',
        ],
      },
      { type: 'heading', text: 'Códigos de recuperação' },
      {
        type: 'callout',
        tone: 'perigo',
        text: 'Guarde os dez códigos fora do Compêndio, em um gerenciador de senhas. Sem eles e sem o aplicativo, só um administrador da organização consegue devolver o acesso.',
      },
      { type: 'heading', text: 'Trocar de celular' },
      {
        type: 'list',
        items: [
          'Com o aparelho antigo em mãos: desative a verificação, troque de aparelho e ative de novo.',
          'Sem o aparelho antigo: entre com um código de recuperação e refaça o pareamento.',
          'Sem aparelho e sem código: peça a um administrador para remover o segundo fator da sua conta.',
        ],
      },
    ],
  },
  {
    id: 11,
    slug: 'planos-e-cobranca',
    title: 'Planos e cobrança',
    spaceId: 2,
    parentId: null,
    order: 2,
    excerpt: 'O que cada plano inclui, como o valor é calculado por editor e o que acontece ao trocar de plano no meio do mês.',
    tags: ['cobrança', 'planos'],
    status: 'publicada',
    authorId: 4,
    updatedAt: daysAgo(38),
    publishedAt: daysAgo(240),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(132),
    views: 5140,
    helpful: 176,
    notHelpful: 29,
    blocks: [
      {
        type: 'paragraph',
        text: 'A cobrança é mensal, por editor ativo. Leitores não são cobrados, então convidar o time inteiro para ler não muda a fatura.',
      },
      { type: 'heading', text: 'Planos' },
      {
        type: 'table',
        rows: [
          ['Plano', 'Por editor/mês', 'Inclui'],
          ['Time', 'R$ 29', 'Espaços ilimitados, histórico de 90 dias, suporte por e-mail'],
          ['Empresa', 'R$ 49', 'Histórico completo, login corporativo, fila de revisões e relatórios'],
          ['Dedicado', 'sob consulta', 'Ambiente isolado, acordo de nível de serviço e gerente de conta'],
        ],
      },
      { type: 'heading', text: 'Como a cobrança é calculada' },
      {
        type: 'paragraph',
        text: 'No dia do fechamento contamos quantas pessoas têm papel de editor, revisor ou administrador. Quem foi promovido no meio do ciclo entra proporcional aos dias restantes.',
      },
      {
        type: 'list',
        items: [
          'Leitor não conta na fatura, em nenhum plano.',
          'Conta desativada deixa de contar no ciclo seguinte.',
          'A troca de plano para cima vale na hora, com o valor proporcional.',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Para trocar para um plano menor, a mudança entra no próximo ciclo — o mês já pago não é reembolsado.',
      },
      { type: 'heading', text: 'Trocar de plano' },
      {
        type: 'paragraph',
        text: 'Só quem administra a organização vê a área de cobrança. A troca é imediata na tela e a confirmação chega por e-mail com o novo valor já calculado.',
      },
    ],
  },
  {
    id: 12,
    slug: 'notas-fiscais-e-recibos',
    title: 'Notas fiscais e recibos',
    spaceId: 2,
    parentId: 11,
    order: 0,
    excerpt: 'Rascunho: onde baixar as notas, como corrigir os dados fiscais e o prazo para a alteração valer no mês.',
    tags: ['cobrança', 'financeiro'],
    status: 'rascunho',
    authorId: 2,
    updatedAt: daysAgo(3),
    publishedAt: daysAgo(3),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(3),
    views: 210,
    helpful: 8,
    notHelpful: 1,
    blocks: [
      {
        type: 'paragraph',
        text: 'A nota fiscal é emitida em até dois dias úteis depois da confirmação do pagamento e fica disponível na própria conta.',
      },
      { type: 'heading', text: 'Onde baixar' },
      {
        type: 'list',
        items: [
          'Configurações, aba Organização, seção de cobrança.',
          'Cada linha traz o mês, o valor e um link para o PDF.',
          'O histórico guarda 24 meses de notas.',
        ],
      },
      { type: 'heading', text: 'Alterar os dados fiscais' },
      {
        type: 'paragraph',
        text: 'Razão social, CNPJ, inscrição municipal e endereço são editados na mesma tela. Depois de salvar, confira a próxima nota: a correção não é aplicada às notas já emitidas.',
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Alterações feitas depois do dia 25 só valem para a nota do mês seguinte.',
      },
    ],
  },

  // ===== Espaço 3 — Engenharia =====
  {
    id: 13,
    slug: 'ambiente-de-desenvolvimento',
    title: 'Ambiente de desenvolvimento',
    spaceId: 3,
    parentId: null,
    order: 0,
    excerpt: 'O que instalar, como subir o projeto e os erros que todo mundo esbarra na primeira semana.',
    tags: ['setup', 'onboarding'],
    status: 'revisar',
    authorId: 3,
    updatedAt: daysAgo(52),
    publishedAt: daysAgo(300),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(160),
    views: 1840,
    helpful: 71,
    notHelpful: 12,
    blocks: [
      {
        type: 'paragraph',
        text: 'O ambiente local sobe inteiro com um comando. Se algum passo aqui não bater com a realidade, corrija a página em vez de avisar no chat.',
      },
      { type: 'heading', text: 'Requisitos' },
      {
        type: 'list',
        items: [
          'Node 20 ou mais novo, instalado por gerenciador de versão.',
          'Docker com pelo menos 4 GB de memória liberados.',
          'Acesso ao repositório e à chave de leitura do cofre de segredos.',
        ],
      },
      { type: 'heading', text: 'Subindo o projeto' },
      {
        type: 'code',
        lang: 'bash',
        text: 'git clone git@github.com:compendio/app.git\ncd app\ncp .env.example .env\nnpm ci\ndocker compose up -d\nnpm run dev',
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Nunca aponte o ambiente local para o banco de produção, nem para "ver rapidinho". Use o dump anonimizado do ambiente de teste.',
      },
      { type: 'heading', text: 'Variáveis de ambiente' },
      {
        type: 'table',
        rows: [
          ['Variável', 'Padrão local', 'O que faz'],
          ['DATABASE_URL', 'postgres://app:app@localhost:5432/app', 'Conexão com o banco'],
          ['REDIS_URL', 'redis://localhost:6379', 'Fila e cache'],
          ['LOG_LEVEL', 'debug', 'Verbosidade do log da aplicação'],
        ],
      },
      { type: 'heading', text: 'Problemas comuns' },
      {
        type: 'list',
        items: [
          'Porta 5432 ocupada: existe um Postgres do sistema rodando — pare o serviço ou troque a porta no compose.',
          'Erro de permissão em node_modules: você rodou npm como root dentro do container.',
          'Migração falhando: rode npm run db:reset, o banco local é descartável.',
        ],
      },
    ],
  },
  {
    id: 14,
    slug: 'padroes-de-api',
    title: 'Padrões de API',
    spaceId: 3,
    parentId: null,
    order: 1,
    excerpt: 'Convenções de nomes, paginação por cursor, tratamento de datas e a política de versionamento dos endpoints.',
    tags: ['api', 'padrões'],
    status: 'publicada',
    authorId: 3,
    updatedAt: daysAgo(24),
    publishedAt: daysAgo(260),
    reviewEveryDays: 120,
    lastReviewedAt: daysAgo(24),
    views: 2630,
    helpful: 119,
    notHelpful: 6,
    blocks: [
      {
        type: 'paragraph',
        text: 'Estes padrões valem para todo endpoint novo. Endpoint antigo fora do padrão só é ajustado quando já vai ser mexido por outro motivo.',
      },
      { type: 'heading', text: 'Nomes e verbos' },
      {
        type: 'list',
        items: [
          'Recurso no plural e em minúsculas: /paginas, /espacos, /comentarios.',
          'Filtro em parâmetro de consulta, nunca em segmento de caminho.',
          'Ação que não é CRUD vira sub-recurso: POST /paginas/12/restauracoes.',
        ],
      },
      { type: 'heading', text: 'Paginação' },
      {
        type: 'code',
        lang: 'json',
        text: '{\n  "data": [ { "id": 12, "titulo": "Padrões de API" } ],\n  "meta": {\n    "proximo_cursor": "eyJpZCI6MTJ9",\n    "tem_mais": true\n  }\n}',
      },
      { type: 'heading', text: 'Datas e fusos' },
      {
        type: 'paragraph',
        text: 'Toda data trafega em UTC no formato ISO-8601 com fuso explícito. Conversão para o horário do usuário é responsabilidade do cliente, sempre.',
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Campo de data termina em _em (criado_em, revisado_em). Campo de duração termina em _dias ou _minutos.',
      },
      { type: 'heading', text: 'Versionamento' },
      {
        type: 'paragraph',
        text: 'A versão vai no cabeçalho, não na URL. Mudança que quebra contrato exige versão nova e seis meses de convivência entre as duas, com aviso na resposta da versão antiga.',
      },
    ],
  },
  {
    id: 15,
    slug: 'erros-e-codigos-de-resposta',
    title: 'Erros e códigos de resposta',
    spaceId: 3,
    parentId: 14,
    order: 0,
    excerpt: 'O formato único de erro, a tabela de códigos que a API usa e a regra de repetição para o cliente.',
    tags: ['api', 'erros'],
    status: 'publicada',
    authorId: 3,
    updatedAt: daysAgo(30),
    publishedAt: daysAgo(250),
    reviewEveryDays: 120,
    lastReviewedAt: daysAgo(30),
    views: 2080,
    helpful: 94,
    notHelpful: 5,
    blocks: [
      {
        type: 'paragraph',
        text: 'Todo erro sai no mesmo formato, com um código legível por máquina e uma mensagem legível por gente. A mensagem pode mudar; o código, não.',
      },
      { type: 'heading', text: 'Formato do erro' },
      {
        type: 'code',
        lang: 'json',
        text: '{\n  "erro": {\n    "codigo": "pagina_nao_encontrada",\n    "mensagem": "A página 12 não existe ou foi removida.",\n    "campos": []\n  }\n}',
      },
      { type: 'heading', text: 'Códigos que usamos' },
      {
        type: 'table',
        rows: [
          ['HTTP', 'Quando acontece', 'O que o cliente faz'],
          ['400', 'Requisição malformada', 'Corrigir e não repetir igual'],
          ['401', 'Token ausente ou expirado', 'Renovar o token e repetir uma vez'],
          ['403', 'Sem permissão no espaço', 'Mostrar a mensagem ao usuário'],
          ['404', 'Recurso inexistente', 'Tratar como ausência, não como falha'],
          ['409', 'Conflito de edição concorrente', 'Recarregar a versão atual e reapresentar'],
          ['422', 'Validação de campo', 'Marcar os campos devolvidos em "campos"'],
          ['429', 'Limite de requisições', 'Esperar o tempo do cabeçalho Retry-After'],
          ['500', 'Falha interna', 'Repetir com espera progressiva, até três vezes'],
        ],
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Nunca devolva 200 com mensagem de erro no corpo. Monitoração e cliente confiam no código HTTP.',
      },
      { type: 'heading', text: 'Repetição' },
      {
        type: 'paragraph',
        text: 'Repita apenas 429 e 5xx, com espera progressiva e um pouco de aleatoriedade. Operações de escrita precisam da chave de idempotência no cabeçalho para poderem ser repetidas com segurança.',
      },
    ],
  },
  {
    id: 16,
    slug: 'deploy-e-rollback',
    title: 'Deploy e rollback',
    spaceId: 3,
    parentId: null,
    order: 2,
    excerpt: 'A janela combinada, o passo a passo da publicação e o que fazer quando é preciso voltar a versão.',
    tags: ['deploy', 'operação'],
    status: 'publicada',
    authorId: 3,
    updatedAt: daysAgo(41),
    publishedAt: daysAgo(230),
    reviewEveryDays: 90,
    lastReviewedAt: daysAgo(125),
    views: 1960,
    helpful: 83,
    notHelpful: 9,
    blocks: [
      {
        type: 'paragraph',
        text: 'Deploy é rotina, não evento. O que exige cuidado é a migração de banco e o rollback — o resto está automatizado.',
      },
      { type: 'heading', text: 'Janela de deploy' },
      {
        type: 'list',
        items: [
          'De terça a quinta, das 9h às 16h.',
          'Nada de deploy na véspera de feriado nem depois das 16h de sexta.',
          'Correção de incidente pode subir a qualquer hora, com aviso no canal de plantão.',
        ],
      },
      { type: 'heading', text: 'O passo a passo' },
      {
        type: 'code',
        lang: 'bash',
        text: 'npm run release -- --dry-run   # confere migrações e variáveis\nnpm run release                # publica em canário (10% do tráfego)\nnpm run release -- --promote   # promove para 100% após 15 minutos limpos',
      },
      {
        type: 'callout',
        tone: 'perigo',
        text: 'Rollback de código é imediato; rollback de banco não é automático. Migração destrutiva só entra em duas etapas: uma que adiciona, outra que remove, com um deploy inteiro entre elas.',
      },
      { type: 'heading', text: 'Depois do deploy' },
      {
        type: 'list',
        items: [
          'Acompanhe erro por minuto e latência do percentil 95 por 15 minutos.',
          'Registre no canal o número da versão e o que mudou em uma linha.',
          'Se precisou voltar, escreva o motivo na página de incidentes no mesmo dia.',
        ],
      },
    ],
  },

  // ===== Espaço 4 — Pessoas & Cultura =====
  {
    id: 17,
    slug: 'onboarding-primeira-semana',
    title: 'Onboarding da primeira semana',
    spaceId: 4,
    parentId: null,
    order: 0,
    excerpt: 'O combinado de como recebemos alguém: o que preparar antes, o que acontece em cada dia e o que se espera na sexta.',
    tags: ['pessoas', 'onboarding'],
    status: 'publicada',
    authorId: 5,
    updatedAt: daysAgo(14),
    publishedAt: daysAgo(320),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(14),
    views: 1620,
    helpful: 74,
    notHelpful: 2,
    blocks: [
      {
        type: 'paragraph',
        text: 'A primeira semana serve para a pessoa entender o contexto e entregar algo pequeno de verdade. Não é semana de assistir vídeo.',
      },
      { type: 'heading', text: 'Antes do primeiro dia' },
      {
        type: 'list',
        items: [
          'Equipamento configurado e enviado com uma semana de antecedência.',
          'Acessos criados e testados por quem vai receber — não deixe para o dia.',
          'Uma pessoa madrinha ou padrinho definida, com agenda reservada.',
        ],
      },
      { type: 'heading', text: 'A semana' },
      {
        type: 'table',
        rows: [
          ['Dia', 'Foco'],
          ['Segunda', 'Boas-vindas, acessos, almoço com o time'],
          ['Terça', 'Contexto do produto e leitura do espaço de Produto'],
          ['Quarta', 'Ambiente de desenvolvimento rodando na máquina'],
          ['Quinta', 'Primeira tarefa pequena, em par com alguém'],
          ['Sexta', 'Conversa de fechamento e ajustes do plano de 30 dias'],
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        text: 'Quem entra tem um padrinho durante 30 dias: a pessoa a quem pode perguntar qualquer coisa sem sentir que está atrapalhando.',
      },
      { type: 'heading', text: 'Ao fim da semana' },
      {
        type: 'list',
        items: [
          'Uma contribuição em produção, mesmo que mínima.',
          'O plano de 30 dias escrito junto com a liderança direta.',
          'Uma página deste espaço corrigida — quem chega enxerga o que está desatualizado.',
        ],
      },
    ],
  },
  {
    id: 18,
    slug: 'checklist-do-primeiro-dia',
    title: 'Checklist do primeiro dia',
    spaceId: 4,
    parentId: 17,
    order: 0,
    excerpt: 'A lista objetiva do que precisa estar pronto até o fim do primeiro dia, com os acessos entregues.',
    tags: ['pessoas', 'checklist'],
    status: 'publicada',
    authorId: 5,
    updatedAt: daysAgo(22),
    publishedAt: daysAgo(300),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(22),
    views: 1180,
    helpful: 58,
    notHelpful: 3,
    blocks: [
      {
        type: 'paragraph',
        text: 'Percorra a lista com a pessoa ao lado, na ordem. Cada item tem um responsável definido e leva poucos minutos.',
      },
      {
        type: 'list',
        items: [
          'Contrato assinado e documentos entregues a Pessoas & Cultura.',
          'E-mail corporativo funcionando e assinatura configurada.',
          'Acesso ao Compêndio, ao repositório e ao chat.',
          'Verificação em duas etapas ativada em todas as contas.',
          'Apresentação ao time no canal geral, com foto e uma linha sobre a pessoa.',
          'Agenda da semana marcada, incluindo a conversa de sexta.',
        ],
      },
      {
        type: 'callout',
        tone: 'sucesso',
        text: 'Se algum item travar, chame o padrinho na hora. Nenhum item desta lista deve virar pendência para a semana seguinte.',
      },
      { type: 'heading', text: 'Acessos entregues' },
      {
        type: 'table',
        rows: [
          ['Sistema', 'Papel inicial', 'Quem libera'],
          ['Compêndio', 'Editor', 'Pessoas & Cultura'],
          ['Repositório', 'Leitura e escrita no time', 'Engenharia'],
          ['Cofre de segredos', 'Leitura do ambiente de teste', 'Engenharia'],
          ['Ferramenta de atendimento', 'Agente', 'Suporte'],
        ],
      },
    ],
  },
  {
    id: 19,
    slug: 'ferias-e-folgas',
    title: 'Férias e folgas',
    spaceId: 4,
    parentId: null,
    order: 1,
    excerpt: 'Como pedir férias, os prazos mínimos por tipo de ausência e as regras de sobreposição dentro do time.',
    tags: ['pessoas', 'benefícios'],
    status: 'revisar',
    authorId: 5,
    updatedAt: daysAgo(70),
    publishedAt: daysAgo(340),
    reviewEveryDays: 180,
    lastReviewedAt: daysAgo(215),
    views: 2340,
    helpful: 91,
    notHelpful: 15,
    blocks: [
      {
        type: 'paragraph',
        text: 'Férias são um direito e um combinado de time: o que a gente organiza com antecedência é o que permite descansar sem ninguém carregando o dobro.',
      },
      { type: 'heading', text: 'Como pedir' },
      {
        type: 'list',
        items: [
          'Combine as datas com a liderança direta antes de registrar.',
          'Registre o pedido no sistema de gestão de pessoas.',
          'Aponte quem cobre cada responsabilidade e avise no canal do time.',
        ],
      },
      { type: 'heading', text: 'Prazos' },
      {
        type: 'table',
        rows: [
          ['Situação', 'Prazo mínimo de aviso'],
          ['Férias de 15 dias ou mais', '45 dias'],
          ['Férias de até 14 dias', '30 dias'],
          ['Folga de um dia', '5 dias'],
          ['Emergência familiar', 'Sem prazo — avise assim que puder'],
        ],
      },
      {
        type: 'callout',
        tone: 'aviso',
        text: 'Em dezembro, no máximo duas pessoas do mesmo time ficam fora ao mesmo tempo. A ordem é por data de registro do pedido.',
      },
      { type: 'heading', text: 'Feriados e ponte' },
      {
        type: 'paragraph',
        text: 'Seguimos os feriados nacionais e os do município da sede. Quando o feriado cai na terça ou na quinta, a empresa emenda a segunda ou a sexta e o dia sai do banco de horas, com o calendário publicado em janeiro.',
      },
    ],
  },
]

// ---- Revisões -----------------------------------------------------------

const bodyOf = (pageId: number): Block[] => {
  const page = PAGES.find((p) => p.id === pageId)
  return page ? page.blocks.map((b) => ({ ...b })) : []
}

/** Remove os blocos nas posições indicadas (simula blocos acrescentados depois). */
function omit(blocks: Block[], ...indexes: number[]): Block[] {
  return blocks.filter((_, i) => !indexes.includes(i))
}

/** Troca o texto de um bloco (simula uma edição de conteúdo). */
function retext(blocks: Block[], index: number, text: string): Block[] {
  return blocks.map((b, i) => (i === index ? { ...b, text } : b))
}

/** Acrescenta um bloco que depois foi removido da página. */
function withExtra(blocks: Block[], at: number, block: Block): Block[] {
  const copy = [...blocks]
  copy.splice(at, 0, block)
  return copy
}

export const REVISIONS: Revision[] = [
  {
    id: 1,
    pageId: 1,
    authorId: 1,
    at: daysAgo(6, 15),
    summary: 'Acrescentei a citação de fechamento e reescrevi o parágrafo de abertura.',
    blocksBefore: retext(
      omit(bodyOf(1), 8),
      0,
      'O Compêndio serve para guardar o conhecimento do time em um lugar só. Esta página mostra como começar.'
    ),
  },
  {
    id: 2,
    pageId: 1,
    authorId: 4,
    at: daysAgo(45, 11),
    summary: 'Incluí o aviso sobre login corporativo.',
    blocksBefore: omit(bodyOf(1), 5, 8),
  },
  {
    id: 3,
    pageId: 4,
    authorId: 4,
    at: daysAgo(4, 16),
    summary: 'Nova tabela de status e ajuste na lista de boas práticas.',
    blocksBefore: omit(bodyOf(4), 6, 7),
  },
  {
    id: 4,
    pageId: 4,
    authorId: 1,
    at: daysAgo(33, 9),
    summary: 'Reescrevi a explicação de como o corpo é montado.',
    blocksBefore: retext(
      bodyOf(4),
      3,
      'O corpo é uma lista de blocos, cada um com um tipo e um conteúdo. A formatação é definida pelo tipo do bloco.'
    ),
  },
  {
    id: 5,
    pageId: 5,
    authorId: 1,
    at: daysAgo(9, 14),
    summary: 'Separei os quatro tons de destaque em blocos de exemplo.',
    blocksBefore: omit(bodyOf(5), 9, 10, 11),
  },
  {
    id: 6,
    pageId: 7,
    authorId: 3,
    at: daysAgo(16, 10),
    summary: 'Tabela de marcas da comparação e aviso sobre restaurar.',
    blocksBefore: omit(bodyOf(7), 6, 8),
  },
  {
    id: 7,
    pageId: 8,
    authorId: 2,
    at: daysAgo(11, 17),
    summary: 'Atualizei a resposta sobre limite de páginas.',
    blocksBefore: retext(
      bodyOf(8),
      9,
      'O plano Time tem limite de 500 páginas. Os planos Empresa e Dedicado não têm limite.'
    ),
  },
  {
    id: 8,
    pageId: 9,
    authorId: 2,
    at: daysAgo(19, 13),
    summary: 'Retirei o passo que mandava limpar o cache do navegador.',
    blocksBefore: withExtra(bodyOf(9), 6, {
      type: 'paragraph',
      text: 'Se o link não abrir, limpe o cache do navegador e tente de novo em uma janela anônima.',
    }),
  },
  {
    id: 9,
    pageId: 11,
    authorId: 4,
    at: daysAgo(38, 11),
    summary: 'Preço do plano Empresa e nova regra de cobrança proporcional.',
    blocksBefore: retext(bodyOf(11), 4, 'A cobrança é feita no primeiro dia do mês, pelo número de editores do dia anterior.'),
  },
  {
    id: 10,
    pageId: 13,
    authorId: 3,
    at: daysAgo(52, 15),
    summary: 'Node 20 no lugar do 18 e nova lista de problemas comuns.',
    blocksBefore: retext(
      omit(bodyOf(13), 8, 9),
      3,
      'Node 18 ou mais novo, instalado por gerenciador de versão.'
    ),
  },
  {
    id: 11,
    pageId: 15,
    authorId: 3,
    at: daysAgo(30, 12),
    summary: 'Incluí 409 e 429 na tabela de códigos.',
    blocksBefore: retext(
      bodyOf(15),
      0,
      'Todo erro sai no mesmo formato, com um código e uma mensagem. Use o código para tratar o caso no cliente.'
    ),
  },
  {
    id: 12,
    pageId: 19,
    authorId: 5,
    at: daysAgo(70, 9),
    summary: 'Nova tabela de prazos e regra de dezembro.',
    blocksBefore: omit(bodyOf(19), 4, 5),
  },
]

// ---- Comentários --------------------------------------------------------

export const COMMENTS: Comment[] = [
  {
    id: 1,
    pageId: 13,
    authorId: 4,
    body: 'O passo do docker compose não menciona a variável do cofre de segredos. Quem chega novo trava exatamente aí.',
    at: daysAgo(12, 9),
    resolved: false,
    parentId: null,
    anchorBlock: 4,
  },
  {
    id: 2,
    pageId: 13,
    authorId: 3,
    body: 'Boa. Vou incluir junto com a revisão dos requisitos, que também está desatualizada.',
    at: daysAgo(11, 14),
    resolved: false,
    parentId: 1,
    anchorBlock: null,
  },
  {
    id: 3,
    pageId: 11,
    authorId: 2,
    body: 'Chegou dúvida no atendimento sobre o proporcional de quem é promovido no meio do mês. Vale um exemplo com número.',
    at: daysAgo(9, 16),
    resolved: false,
    parentId: null,
    anchorBlock: 4,
  },
  {
    id: 4,
    pageId: 9,
    authorId: 5,
    body: 'A parte de bloqueio por tentativas resolveu dois chamados hoje. Sugiro linkar isso na página de duas etapas.',
    at: daysAgo(7, 11),
    resolved: true,
    parentId: null,
    anchorBlock: 7,
  },
  {
    id: 5,
    pageId: 4,
    authorId: 1,
    body: 'Podemos deixar explícito que trocar o tipo do bloco apaga o conteúdo? Já perdi um parágrafo por isso.',
    at: daysAgo(5, 10),
    resolved: true,
    parentId: null,
    anchorBlock: 4,
  },
  {
    id: 6,
    pageId: 4,
    authorId: 4,
    body: 'Já está na lista da seção de corpo, terceiro item. Fechando aqui.',
    at: daysAgo(4, 18),
    resolved: true,
    parentId: 5,
    anchorBlock: null,
  },
  {
    id: 7,
    pageId: 19,
    authorId: 3,
    body: 'A regra de dezembro mudou na última reunião de lideranças? Ouvi falar em três pessoas por time.',
    at: daysAgo(3, 15),
    resolved: false,
    parentId: null,
    anchorBlock: 5,
  },
  {
    id: 8,
    pageId: 16,
    authorId: 4,
    body: 'Vale citar quem avisa o suporte quando o deploy muda alguma tela. Hoje descobrimos pelo cliente.',
    at: daysAgo(2, 13),
    resolved: false,
    parentId: null,
    anchorBlock: 6,
  },
  {
    id: 9,
    pageId: 8,
    authorId: 2,
    body: 'Incluí a resposta sobre uso sem internet depois do terceiro chamado da semana sobre isso.',
    at: daysAgo(11, 17),
    resolved: true,
    parentId: null,
    anchorBlock: null,
  },
  {
    id: 10,
    pageId: 5,
    authorId: 5,
    body: 'O exemplo de destaque de perigo ficou ótimo. Copiei o critério para o espaço de Pessoas.',
    at: daysAgo(8, 12),
    resolved: false,
    parentId: null,
    anchorBlock: 10,
  },
]

// ---- Séries do painel ---------------------------------------------------

export const VIEWS_SERIES: SeriesPoint[] = [
  { label: 'Jan', value: 8240 },
  { label: 'Fev', value: 9110 },
  { label: 'Mar', value: 10480 },
  { label: 'Abr', value: 9860 },
  { label: 'Mai', value: 11730 },
  { label: 'Jun', value: 12940 },
  { label: 'Jul', value: 13610 },
  { label: 'Ago', value: 14280 },
]

export const EDITS_SERIES: SeriesPoint[] = [
  { label: 'Jan', value: 22 },
  { label: 'Fev', value: 31 },
  { label: 'Mar', value: 18 },
  { label: 'Abr', value: 27 },
  { label: 'Mai', value: 35 },
  { label: 'Jun', value: 29 },
  { label: 'Jul', value: 41 },
  { label: 'Ago', value: 24 },
]
