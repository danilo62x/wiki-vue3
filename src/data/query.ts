import type {
  Block,
  BlockDiff,
  Comment,
  Member,
  Page,
  PageNode,
  PageStatus,
  Revision,
  ReviewRow,
  Space,
  TocItem,
} from './types'

// ---- Lookups ------------------------------------------------------------

export function spaceById(list: Space[], id: number): Space | undefined {
  return list.find((s) => s.id === id)
}
export function spaceBySlug(list: Space[], slug: string): Space | undefined {
  return list.find((s) => s.slug === slug)
}
export function pageById(list: Page[], id: number): Page | undefined {
  return list.find((p) => p.id === id)
}
export function pageBySlug(list: Page[], slug: string): Page | undefined {
  return list.find((p) => p.slug === slug)
}
export function memberById(list: Member[], id: number): Member | undefined {
  return list.find((m) => m.id === id)
}

/** Slug simples, usado no editor e nas âncoras do sumário. */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// ---- Árvore de páginas --------------------------------------------------

const byOrder = (a: Page, b: Page) => a.order - b.order || a.title.localeCompare(b.title)

export function pagesOfSpace(list: Page[], spaceId: number): Page[] {
  return list.filter((p) => p.spaceId === spaceId).sort(byOrder)
}

export function rootPages(list: Page[], spaceId?: number): Page[] {
  return list
    .filter((p) => p.parentId === null && (spaceId === undefined || p.spaceId === spaceId))
    .sort(byOrder)
}

export function childrenOf(list: Page[], parentId: number): Page[] {
  return list.filter((p) => p.parentId === parentId).sort(byOrder)
}

/** Árvore de dois níveis de um espaço (ou de todos, sem `spaceId`). */
export function buildTree(list: Page[], spaceId?: number): PageNode[] {
  return rootPages(list, spaceId).map((page) => ({ page, children: childrenOf(list, page.id) }))
}

/** Ancestrais da página, da raiz até ela (inclusive). */
export function pagePath(list: Page[], page: Page): Page[] {
  const parent = page.parentId !== null ? pageById(list, page.parentId) : undefined
  return parent ? [parent, page] : [page]
}

/** Páginas que podem ser pai da página informada (nível 1, sem ciclo). */
export function possibleParents(list: Page[], page: { id: number | null; spaceId: number }): Page[] {
  return rootPages(list, page.spaceId).filter((p) => p.id !== page.id)
}

/** Uma página com filhos não pode virar filha de ninguém (limite de 2 níveis). */
export function canNest(list: Page[], pageId: number): boolean {
  return childrenOf(list, pageId).length === 0
}

// ---- Sumário lateral ----------------------------------------------------

/** Sumário gerado dos blocos `heading`, com âncoras únicas. */
export function tocFromBlocks(blocks: Block[]): TocItem[] {
  const used = new Map<string, number>()
  const items: TocItem[] = []
  blocks.forEach((block, blockIndex) => {
    if (block.type !== 'heading' || !block.text) return
    const base = slugify(block.text) || `secao-${blockIndex}`
    const seen = used.get(base) ?? 0
    used.set(base, seen + 1)
    items.push({ id: seen === 0 ? base : `${base}-${seen + 1}`, text: block.text, blockIndex })
  })
  return items
}

// ---- Texto e busca ------------------------------------------------------

export function blockText(block: Block): string {
  if (block.type === 'list') return (block.items ?? []).join(' ')
  if (block.type === 'table') return (block.rows ?? []).map((r) => r.join(' ')).join(' ')
  return block.text ?? ''
}

export function pageText(page: Page): string {
  return [page.title, page.excerpt, ...page.blocks.map(blockText)].join(' ')
}

/** Minutos de leitura estimados a 200 palavras por minuto. */
export function readingMinutes(page: { blocks: Block[] }): number {
  const words = page.blocks.map(blockText).join(' ').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export interface Snippet {
  before: string
  match: string
  after: string
}

/** Trecho com o termo destacado, para os resultados de busca. */
export function makeSnippet(text: string, term: string, radius = 90): Snippet {
  const clean = text.replace(/\s+/g, ' ').trim()
  const needle = term.trim().toLowerCase()
  if (!needle) return { before: clean.slice(0, radius * 2), match: '', after: '' }
  const at = clean.toLowerCase().indexOf(needle)
  if (at === -1) return { before: clean.slice(0, radius * 2), match: '', after: '' }
  const start = Math.max(0, at - radius)
  const end = Math.min(clean.length, at + needle.length + radius)
  return {
    before: (start > 0 ? '… ' : '') + clean.slice(start, at),
    match: clean.slice(at, at + needle.length),
    after: clean.slice(at + needle.length, end) + (end < clean.length ? ' …' : ''),
  }
}

export interface PageFilters {
  search?: string
  spaceId?: number | 'all'
  status?: PageStatus | 'all'
  authorId?: number | 'all'
  tag?: string | 'all'
  onlyPublished?: boolean
}

export function filterPages(list: Page[], f: PageFilters = {}): Page[] {
  const term = (f.search ?? '').trim().toLowerCase()
  return list.filter((p) => {
    if (f.onlyPublished && p.status === 'rascunho') return false
    if (f.spaceId && f.spaceId !== 'all' && p.spaceId !== f.spaceId) return false
    if (f.status && f.status !== 'all' && p.status !== f.status) return false
    if (f.authorId && f.authorId !== 'all' && p.authorId !== f.authorId) return false
    if (f.tag && f.tag !== 'all' && !p.tags.includes(f.tag)) return false
    if (!term) return true
    return pageText(p).toLowerCase().includes(term)
  })
}

export interface SearchHit {
  page: Page
  snippet: Snippet
  score: number
}

/** Busca da central de ajuda: título vale mais que corpo. */
export function searchPages(list: Page[], term: string, f: Omit<PageFilters, 'search'> = {}): SearchHit[] {
  const needle = term.trim().toLowerCase()
  const scoped = filterPages(list, { ...f, onlyPublished: f.onlyPublished ?? true })
  if (!needle) {
    return scoped
      .sort((a, b) => b.views - a.views)
      .map((page) => ({ page, snippet: makeSnippet(page.excerpt, ''), score: 0 }))
  }
  return scoped
    .map((page) => {
      const title = page.title.toLowerCase()
      const excerpt = page.excerpt.toLowerCase()
      const body = page.blocks.map(blockText).join(' ')
      let score = 0
      if (title.includes(needle)) score += 10
      if (excerpt.includes(needle)) score += 4
      if (page.tags.some((tag) => tag.toLowerCase().includes(needle))) score += 3
      if (body.toLowerCase().includes(needle)) score += 2
      const source = excerpt.includes(needle) ? page.excerpt : body.toLowerCase().includes(needle) ? body : page.excerpt
      return { page, snippet: makeSnippet(source, needle), score }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || b.page.views - a.page.views)
}

export function allTags(list: Page[]): string[] {
  const seen: string[] = []
  for (const page of list) for (const tag of page.tags) if (!seen.includes(tag)) seen.push(tag)
  return seen.sort((a, b) => a.localeCompare(b))
}

export function popularPages(list: Page[], limit = 5): Page[] {
  return [...list]
    .filter((p) => p.status !== 'rascunho')
    .sort((a, b) => b.views - a.views)
    .slice(0, limit)
}

export function recentlyUpdated(list: Page[], limit = 5): Page[] {
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, limit)
}

/** Páginas parecidas: mesmo espaço primeiro, depois tags em comum. */
export function relatedPages(list: Page[], current: Page, limit = 4): Page[] {
  const others = list.filter((p) => p.id !== current.id && p.status !== 'rascunho')
  const score = (p: Page) => {
    let s = 0
    if (p.spaceId === current.spaceId) s += 3
    if (p.parentId === current.parentId && current.parentId !== null) s += 2
    s += p.tags.filter((tag) => current.tags.includes(tag)).length * 2
    return s
  }
  return [...others]
    .map((p) => ({ p, s: score(p) }))
    .filter((row) => row.s > 0)
    .sort((a, b) => b.s - a.s || b.p.views - a.p.views)
    .slice(0, limit)
    .map((row) => row.p)
}

// ---- Revisão / página desatualizada -------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000

/** Data em que a página precisa ser revisada de novo. */
export function reviewDueAt(page: Page): Date {
  return new Date(new Date(page.lastReviewedAt).getTime() + page.reviewEveryDays * DAY_MS)
}

/** Dias de atraso da revisão (0 quando ainda está em dia). */
export function daysOverdue(page: Page, now = new Date()): number {
  const diff = now.getTime() - reviewDueAt(page).getTime()
  return diff <= 0 ? 0 : Math.floor(diff / DAY_MS)
}

/** Dias que faltam para a próxima revisão (0 quando já venceu). */
export function daysUntilReview(page: Page, now = new Date()): number {
  const diff = reviewDueAt(page).getTime() - now.getTime()
  return diff <= 0 ? 0 : Math.ceil(diff / DAY_MS)
}

/** Página desatualizada: lastReviewedAt + reviewEveryDays já passou. */
export function isStale(page: Page, now = new Date()): boolean {
  return daysOverdue(page, now) > 0
}

/** Fila de revisões, da mais atrasada para a menos atrasada. */
export function reviewQueue(list: Page[], now = new Date()): ReviewRow[] {
  return list
    .filter((page) => isStale(page, now) || page.status === 'revisar')
    .map((page) => ({
      page,
      dueAt: reviewDueAt(page).toISOString(),
      daysOverdue: daysOverdue(page, now),
    }))
    .sort((a, b) => b.daysOverdue - a.daysOverdue || a.page.title.localeCompare(b.page.title))
}

export function staleCount(list: Page[], now = new Date()): number {
  return list.filter((page) => isStale(page, now)).length
}

// ---- Comparação de versões ---------------------------------------------

/** Assinatura usada para casar blocos iguais entre duas versões. */
export function blockSignature(block: Block): string {
  return [block.type, block.tone ?? '', block.lang ?? '', blockText(block)].join('')
}

/**
 * Diff simples por bloco entre a versão antiga e a atual. Casa os blocos
 * idênticos por maior subsequência comum e classifica o resto em
 * alterado / removido / novo.
 */
export function diffBlocks(before: Block[], after: Block[]): BlockDiff[] {
  const a = before.map(blockSignature)
  const b = after.map(blockSignature)

  // Tabela da maior subsequência comum.
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const rows: BlockDiff[] = []
  let i = 0
  let j = 0
  const pending: { removed: Block[]; added: Block[] } = { removed: [], added: [] }

  const flush = () => {
    const pairs = Math.min(pending.removed.length, pending.added.length)
    for (let k = 0; k < pairs; k++) {
      rows.push({ kind: 'alterado', before: pending.removed[k], after: pending.added[k] })
    }
    for (let k = pairs; k < pending.removed.length; k++) {
      rows.push({ kind: 'removido', before: pending.removed[k] })
    }
    for (let k = pairs; k < pending.added.length; k++) {
      rows.push({ kind: 'novo', after: pending.added[k] })
    }
    pending.removed = []
    pending.added = []
  }

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      flush()
      rows.push({ kind: 'igual', before: before[i], after: after[j] })
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      pending.removed.push(before[i])
      i++
    } else {
      pending.added.push(after[j])
      j++
    }
  }
  while (i < a.length) {
    pending.removed.push(before[i])
    i++
  }
  while (j < b.length) {
    pending.added.push(after[j])
    j++
  }
  flush()

  return rows
}

export interface DiffSummary {
  igual: number
  alterado: number
  removido: number
  novo: number
}

export function diffSummary(rows: BlockDiff[]): DiffSummary {
  return rows.reduce<DiffSummary>(
    (acc, row) => ({ ...acc, [row.kind]: acc[row.kind] + 1 }),
    { igual: 0, alterado: 0, removido: 0, novo: 0 }
  )
}

// ---- Revisões e comentários --------------------------------------------

export function revisionsOfPage(list: Revision[], pageId: number): Revision[] {
  return list.filter((r) => r.pageId === pageId).sort((a, b) => b.at.localeCompare(a.at))
}

export function commentsOfPage(list: Comment[], pageId: number): Comment[] {
  return list.filter((c) => c.pageId === pageId).sort((a, b) => a.at.localeCompare(b.at))
}

export function openComments(list: Comment[]): Comment[] {
  return list.filter((c) => !c.resolved)
}

export interface CommentThread {
  comment: Comment
  replies: Comment[]
}

/** Comentários de primeiro nível com as respostas aninhadas. */
export function commentThreads(list: Comment[], pageId?: number): CommentThread[] {
  const scoped = pageId === undefined ? list : list.filter((c) => c.pageId === pageId)
  return scoped
    .filter((c) => c.parentId === null)
    .sort((a, b) => b.at.localeCompare(a.at))
    .map((comment) => ({
      comment,
      replies: list.filter((r) => r.parentId === comment.id).sort((a, b) => a.at.localeCompare(b.at)),
    }))
}

// ---- Números do painel --------------------------------------------------

export function countByStatus(list: Page[], status: PageStatus): number {
  return list.filter((p) => p.status === status).length
}

export function totalViews(list: Page[]): number {
  return list.reduce((sum, p) => sum + p.views, 0)
}

export interface SpaceStat {
  space: Space
  pages: number
  views: number
  stale: number
}

export function spaceStats(spaces: Space[], pages: Page[], now = new Date()): SpaceStat[] {
  return spaces.map((space) => {
    const rows = pages.filter((p) => p.spaceId === space.id)
    return {
      space,
      pages: rows.length,
      views: rows.reduce((sum, p) => sum + p.views, 0),
      stale: rows.filter((p) => isStale(p, now)).length,
    }
  })
}

/** Percentual de votos "foi útil" da página. */
export function helpfulRate(page: Page): number {
  const total = page.helpful + page.notHelpful
  if (total === 0) return 0
  return Math.round((page.helpful / total) * 100)
}

// ---- Paginação ----------------------------------------------------------

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage
  return list.slice(start, start + perPage)
}

export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage))
}
