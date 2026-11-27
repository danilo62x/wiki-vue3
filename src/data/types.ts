// ===== Wiki & Base de conhecimento — domínio =====

export type PageStatus = 'rascunho' | 'publicada' | 'revisar'

export type BlockType = 'paragraph' | 'heading' | 'list' | 'quote' | 'code' | 'callout' | 'table'

/** Tom de um bloco `callout`. */
export type CalloutTone = 'info' | 'aviso' | 'perigo' | 'sucesso'

export interface Block {
  type: BlockType
  /** paragraph / heading / quote / code / callout */
  text?: string
  /** list */
  items?: string[]
  /** table — a primeira linha é o cabeçalho */
  rows?: string[][]
  /** code */
  lang?: string
  /** callout */
  tone?: CalloutTone
}

export type SpaceVisibility = 'publico' | 'interno'

export interface Space {
  id: number
  slug: string
  name: string
  description: string
  /** Nome de um ícone do IconBase. */
  icon: string
  /** Cor de destaque em hexadecimal. */
  color: string
  visibility: SpaceVisibility
  pageCount: number
}

export interface Page {
  id: number
  slug: string
  title: string
  spaceId: number
  /** null quando é uma página de primeiro nível. */
  parentId: number | null
  /** Posição entre os irmãos. */
  order: number
  blocks: Block[]
  excerpt: string
  tags: string[]
  status: PageStatus
  authorId: number
  updatedAt: string
  publishedAt: string
  /** Periodicidade da revisão, em dias. */
  reviewEveryDays: number
  lastReviewedAt: string
  views: number
  helpful: number
  notHelpful: number
}

export interface Revision {
  id: number
  pageId: number
  authorId: number
  at: string
  summary: string
  /** Corpo da página como estava antes desta edição. */
  blocksBefore: Block[]
}

export interface Comment {
  id: number
  pageId: number
  authorId: number
  body: string
  at: string
  resolved: boolean
  /** Comentário-pai quando é uma resposta. */
  parentId: number | null
  /** Índice do bloco comentado, quando o comentário é ancorado. */
  anchorBlock: number | null
}

export interface Member {
  id: number
  name: string
  role: string
  avatar: string
}

// ---- Derivados usados nas telas ----------------------------------------

/** Item do sumário lateral, gerado dos blocos `heading`. */
export interface TocItem {
  id: string
  text: string
  blockIndex: number
}

/** Nó da árvore de páginas (2 níveis). */
export interface PageNode {
  page: Page
  children: Page[]
}

export type DiffKind = 'igual' | 'alterado' | 'removido' | 'novo'

export interface BlockDiff {
  kind: DiffKind
  before?: Block
  after?: Block
}

/** Linha da fila de revisões. */
export interface ReviewRow {
  page: Page
  dueAt: string
  daysOverdue: number
}

export interface SeriesPoint {
  label: string
  value: number
}
