import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Block, CalloutTone, Page, PageStatus } from '@/data/types'

export interface EditorDraft {
  id: number | null
  title: string
  slug: string
  excerpt: string
  blocks: Block[]
  spaceId: number
  parentId: number | null
  tags: string[]
  status: PageStatus
  /** Responsável pela página — quem assina a próxima revisão. */
  authorId: number
  reviewEveryDays: number
  lastReviewedAt: string
  /** Resumo da edição, guardado junto da versão anterior. */
  summary: string
}

const today = () => new Date().toISOString()

const EMPTY = (): EditorDraft => ({
  id: null,
  title: '',
  slug: '',
  excerpt: '',
  blocks: [{ type: 'paragraph', text: '' }],
  spaceId: 1,
  parentId: null,
  tags: [],
  status: 'rascunho',
  authorId: 1,
  reviewEveryDays: 180,
  lastReviewedAt: today(),
  summary: '',
})

/** Bloco vazio do tipo pedido, já com os campos que aquele tipo usa. */
export function emptyBlock(type: Block['type']): Block {
  if (type === 'list') return { type, items: [''] }
  if (type === 'table') {
    return { type, rows: [['Coluna', 'Coluna'], ['', '']] }
  }
  if (type === 'callout') return { type, text: '', tone: 'info' as CalloutTone }
  if (type === 'code') return { type, text: '', lang: 'bash' }
  return { type, text: '' }
}

export const useEditorStore = defineStore(
  'wk-editor',
  () => {
    const draft = ref<EditorDraft>(EMPTY())
    const dirty = ref(false)

    function loadFrom(page: Page) {
      draft.value = {
        id: page.id,
        title: page.title,
        slug: page.slug,
        excerpt: page.excerpt,
        blocks: page.blocks.map((b) => ({ ...b })),
        spaceId: page.spaceId,
        parentId: page.parentId,
        tags: [...page.tags],
        status: page.status,
        authorId: page.authorId,
        reviewEveryDays: page.reviewEveryDays,
        lastReviewedAt: page.lastReviewedAt,
        summary: '',
      }
      dirty.value = false
    }
    function startNew(spaceId?: number) {
      draft.value = {
        ...EMPTY(),
        spaceId: spaceId ?? EMPTY().spaceId,
        lastReviewedAt: today(),
        blocks: [{ type: 'paragraph', text: '' }],
      }
      dirty.value = false
    }
    function patch(value: Partial<EditorDraft>) {
      draft.value = { ...draft.value, ...value }
      dirty.value = true
    }
    function setBlock(index: number, block: Block) {
      draft.value = {
        ...draft.value,
        blocks: draft.value.blocks.map((b, i) => (i === index ? block : b)),
      }
      dirty.value = true
    }
    function addBlock(block: Block, at?: number) {
      const blocks = [...draft.value.blocks]
      blocks.splice(at ?? blocks.length, 0, block)
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }
    function removeBlock(index: number) {
      const blocks = draft.value.blocks.filter((_, i) => i !== index)
      draft.value = {
        ...draft.value,
        blocks: blocks.length ? blocks : [{ type: 'paragraph', text: '' }],
      }
      dirty.value = true
    }
    function moveBlock(index: number, direction: -1 | 1) {
      const blocks = [...draft.value.blocks]
      const target = index + direction
      if (target < 0 || target >= blocks.length) return
      ;[blocks[index], blocks[target]] = [blocks[target], blocks[index]]
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }
    function markClean() {
      dirty.value = false
    }
    function reset() {
      draft.value = EMPTY()
      dirty.value = false
    }

    return {
      draft,
      dirty,
      loadFrom,
      startNew,
      patch,
      setBlock,
      addBlock,
      removeBlock,
      moveBlock,
      markClean,
      reset,
    }
  },
  {
    persist: {
      key: 'wk-editor',
      pick: ['draft', 'dirty'],
    },
  }
)
