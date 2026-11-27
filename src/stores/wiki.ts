import { defineStore } from 'pinia'
import { ref } from 'vue'
import { COMMENTS, MEMBERS, PAGES, REVISIONS, SPACES } from '@/data/mock'
import type { Block, Comment, Member, Page, Revision, Space } from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

const byOrder = (a: Page, b: Page) => a.order - b.order || a.title.localeCompare(b.title)

/** Recalcula o total de páginas de cada espaço. */
function withCounts(spaces: Space[], pages: Page[]): Space[] {
  return spaces.map((s) => ({ ...s, pageCount: pages.filter((p) => p.spaceId === s.id).length }))
}

export interface NewPageInput {
  title: string
  slug: string
  spaceId: number
  parentId: number | null
  blocks: Block[]
  excerpt: string
  tags: string[]
  status: Page['status']
  authorId: number
  reviewEveryDays: number
  lastReviewedAt: string
}

const seed = () => ({
  spaces: SPACES.map((s) => ({ ...s })),
  pages: PAGES.map((p) => ({ ...p, blocks: p.blocks.map((b) => ({ ...b })), tags: [...p.tags] })),
  revisions: REVISIONS.map((r) => ({ ...r, blocksBefore: r.blocksBefore.map((b) => ({ ...b })) })),
  comments: COMMENTS.map((c) => ({ ...c })),
  members: MEMBERS.map((m) => ({ ...m })),
})

export const useWikiStore = defineStore(
  'wk-data',
  () => {
    const initial = seed()

    const spaces = ref<Space[]>(initial.spaces)
    const pages = ref<Page[]>(initial.pages)
    const revisions = ref<Revision[]>(initial.revisions)
    const comments = ref<Comment[]>(initial.comments)
    const members = ref<Member[]>(initial.members)

    // ---- Espaços ----
    function addSpace(data: Omit<Space, 'id' | 'pageCount'>): Space {
      const space: Space = { ...data, id: nextId(spaces.value), pageCount: 0 }
      spaces.value = [...spaces.value, space]
      return space
    }
    function updateSpace(id: number, patch: Partial<Space>) {
      spaces.value = spaces.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }
    function removeSpace(id: number) {
      const removedIds = pages.value.filter((p) => p.spaceId === id).map((p) => p.id)
      const next = pages.value.filter((p) => p.spaceId !== id)
      pages.value = next
      spaces.value = withCounts(
        spaces.value.filter((s) => s.id !== id),
        next
      )
      revisions.value = revisions.value.filter((r) => !removedIds.includes(r.pageId))
      comments.value = comments.value.filter((c) => !removedIds.includes(c.pageId))
    }

    // ---- Páginas ----
    function addPage(data: NewPageInput): Page {
      const siblings = pages.value.filter((p) => p.spaceId === data.spaceId && p.parentId === data.parentId)
      const now = new Date().toISOString()
      const page: Page = {
        ...data,
        id: nextId(pages.value),
        order: siblings.length,
        updatedAt: now,
        publishedAt: now,
        views: 0,
        helpful: 0,
        notHelpful: 0,
      }
      pages.value = [...pages.value, page]
      spaces.value = withCounts(spaces.value, pages.value)
      return page
    }
    function updatePage(id: number, patch: Partial<Page>, summary?: string) {
      const current = pages.value.find((p) => p.id === id)
      if (!current) return

      // Toda alteração de corpo guarda a versão anterior no histórico.
      const bodyChanged =
        patch.blocks !== undefined && JSON.stringify(patch.blocks) !== JSON.stringify(current.blocks)
      if (bodyChanged) {
        revisions.value = [
          ...revisions.value,
          {
            id: nextId(revisions.value),
            pageId: id,
            authorId: current.authorId,
            at: new Date().toISOString(),
            summary: summary || 'Edição do corpo da página',
            blocksBefore: current.blocks.map((b) => ({ ...b })),
          },
        ]
      }

      // Trocar de espaço devolve a página ao primeiro nível.
      const movedSpace = patch.spaceId !== undefined && patch.spaceId !== current.spaceId
      const next: Page = {
        ...current,
        ...patch,
        parentId: movedSpace ? (patch.parentId ?? null) : (patch.parentId ?? current.parentId),
        updatedAt: new Date().toISOString(),
      }
      pages.value = pages.value.map((p) => (p.id === id ? next : p))
      spaces.value = withCounts(spaces.value, pages.value)
    }
    function removePage(id: number) {
      // Os filhos sobem um nível em vez de sumirem junto.
      pages.value = pages.value
        .filter((p) => p.id !== id)
        .map((p) => (p.parentId === id ? { ...p, parentId: null } : p))
      spaces.value = withCounts(spaces.value, pages.value)
      revisions.value = revisions.value.filter((r) => r.pageId !== id)
      comments.value = comments.value.filter((c) => c.pageId !== id)
    }
    /** Move na árvore: novo pai (null = primeiro nível) e nova posição entre irmãos. */
    function movePage(id: number, parentId: number | null, index: number) {
      const list = pages.value
      const page = list.find((p) => p.id === id)
      if (!page) return
      // Limite de dois níveis: página com filhos continua no primeiro nível.
      if (parentId !== null && list.some((p) => p.parentId === id)) return
      if (parentId === id) return
      const parent = parentId !== null ? list.find((p) => p.id === parentId) : undefined
      if (parentId !== null && (!parent || parent.parentId !== null)) return

      const siblings = list
        .filter((p) => p.id !== id && p.spaceId === page.spaceId && p.parentId === parentId)
        .sort(byOrder)
      const at = Math.max(0, Math.min(index, siblings.length))
      const ordered = [...siblings.slice(0, at), { ...page, parentId }, ...siblings.slice(at)]
      const orders = new Map(ordered.map((p, i) => [p.id, i]))

      pages.value = list.map((p) => {
        if (p.id === id) return { ...p, parentId, order: orders.get(id) ?? 0 }
        return orders.has(p.id) ? { ...p, order: orders.get(p.id)! } : p
      })
    }
    function setStatus(id: number, status: Page['status']) {
      pages.value = pages.value.map((p) =>
        p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
      )
    }
    function markReviewed(id: number) {
      const now = new Date().toISOString()
      pages.value = pages.value.map((p) =>
        p.id === id ? { ...p, lastReviewedAt: now, status: p.status === 'revisar' ? 'publicada' : p.status } : p
      )
    }
    function vote(id: number, helpful: boolean) {
      pages.value = pages.value.map((p) =>
        p.id === id ? (helpful ? { ...p, helpful: p.helpful + 1 } : { ...p, notHelpful: p.notHelpful + 1 }) : p
      )
    }

    // ---- Revisões ----
    function restoreRevision(revisionId: number) {
      const revision = revisions.value.find((r) => r.id === revisionId)
      if (!revision) return
      const page = pages.value.find((p) => p.id === revision.pageId)
      if (!page) return

      // O corpo atual entra no histórico antes de ser substituído.
      const backup: Revision = {
        id: nextId(revisions.value),
        pageId: page.id,
        authorId: page.authorId,
        at: new Date().toISOString(),
        summary: 'Versão substituída por uma restauração',
        blocksBefore: page.blocks.map((b) => ({ ...b })),
      }
      revisions.value = [...revisions.value, backup]
      pages.value = pages.value.map((p) =>
        p.id === page.id
          ? { ...p, blocks: revision.blocksBefore.map((b) => ({ ...b })), updatedAt: new Date().toISOString() }
          : p
      )
    }

    // ---- Comentários ----
    function addComment(data: Omit<Comment, 'id' | 'at' | 'resolved'>): Comment {
      const comment: Comment = {
        ...data,
        id: nextId(comments.value),
        at: new Date().toISOString(),
        resolved: false,
      }
      comments.value = [...comments.value, comment]
      return comment
    }
    function toggleResolved(id: number) {
      comments.value = comments.value.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c))
    }
    function removeComment(id: number) {
      comments.value = comments.value.filter((c) => c.id !== id && c.parentId !== id)
    }

    function reset() {
      const fresh = seed()
      spaces.value = fresh.spaces
      pages.value = fresh.pages
      revisions.value = fresh.revisions
      comments.value = fresh.comments
      members.value = fresh.members
    }

    return {
      spaces,
      pages,
      revisions,
      comments,
      members,
      addSpace,
      updateSpace,
      removeSpace,
      addPage,
      updatePage,
      removePage,
      movePage,
      setStatus,
      markReviewed,
      vote,
      restoreRevision,
      addComment,
      toggleResolved,
      removeComment,
      reset,
    }
  },
  {
    persist: {
      key: 'wk-data',
      pick: ['spaces', 'pages', 'revisions', 'comments', 'members'],
    },
  }
)
