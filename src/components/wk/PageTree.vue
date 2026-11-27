<template>
  <p v-if="tree.length === 0" class="px-2 py-6 text-sm text-muted">{{ emptyLabel ?? t('common.noResults') }}</p>

  <div v-else>
    <ul class="space-y-0.5">
      <li v-for="row in rows" :key="row.page.id">
        <div
          :draggable="draggable"
          :class="`group flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition ${indicatorFor(row.page)} ${
            selectedId === row.page.id ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-gray-50 dark:hover:bg-white/5'
          } ${dragId === row.page.id ? 'opacity-40' : ''}`"
          :style="{ marginLeft: `${row.depth * 18}px` }"
          @dragstart="onDragStart($event, row.page)"
          @dragend="onDragEnd"
          @dragover="onDragOver($event, row.page)"
          @dragleave="onDragLeave(row.page)"
          @drop="onDrop($event, row.page)"
        >
          <button
            v-if="row.kids.length > 0"
            type="button"
            :aria-label="ui.isExpanded(row.page.id) ? t('tree.collapse') : t('tree.expand')"
            class="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted hover:text-heading"
            @click="ui.toggleExpanded(row.page.id)"
          >
            <IconBase
              name="chevron-right"
              :size="14"
              :class-name="ui.isExpanded(row.page.id) ? 'rotate-90 transition' : 'transition'"
            />
          </button>
          <span v-else class="h-5 w-5 shrink-0" />

          <span
            v-if="draggable"
            class="cursor-grab text-gray-300 opacity-0 transition group-hover:opacity-100 dark:text-gray-600"
            :title="t('tree.dragHint')"
          >
            <IconBase name="dots-vertical" :size="14" />
          </span>

          <RouterLink
            v-if="linkTo"
            :to="linkTo(row.page)"
            class="min-w-0 flex-1 text-body"
            @click="emit('select', row.page)"
          >
            <span class="flex min-w-0 flex-1 items-center gap-2">
              <IconBase
                :name="row.kids.length > 0 ? 'folder' : 'file-text'"
                :size="16"
                class-name="shrink-0 text-muted"
              />
              <span :class="`truncate ${selectedId === row.page.id ? 'font-semibold text-brand-600 dark:text-brand-400' : ''}`">
                {{ row.page.title }}
              </span>
            </span>
          </RouterLink>
          <button
            v-else
            type="button"
            class="min-w-0 flex-1 text-left text-body"
            @click="emit('select', row.page)"
          >
            <span class="flex min-w-0 flex-1 items-center gap-2">
              <IconBase
                :name="row.kids.length > 0 ? 'folder' : 'file-text'"
                :size="16"
                class-name="shrink-0 text-muted"
              />
              <span :class="`truncate ${selectedId === row.page.id ? 'font-semibold text-brand-600 dark:text-brand-400' : ''}`">
                {{ row.page.title }}
              </span>
            </span>
          </button>

          <span v-if="showStatus" class="hidden shrink-0 items-center gap-1.5 sm:flex">
            <StaleBadge :page="row.page" />
            <PagePill :status="row.page.status" />
          </span>

          <span v-if="draggable" class="flex shrink-0 items-center opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              :aria-label="t('tree.moveUp')"
              class="flex h-6 w-6 items-center justify-center rounded text-muted hover:text-heading"
              @click="nudge(row.page, -1)"
            >
              <IconBase name="arrow-up" :size="13" />
            </button>
            <button
              type="button"
              :aria-label="t('tree.moveDown')"
              class="flex h-6 w-6 items-center justify-center rounded text-muted hover:text-heading"
              @click="nudge(row.page, 1)"
            >
              <IconBase name="arrow-down" :size="13" />
            </button>
          </span>
        </div>
      </li>
    </ul>
    <p v-if="draggable" class="mt-4 px-2 text-xs text-muted">{{ t('tree.dragHint') }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import PagePill from './PagePill.vue'
import StaleBadge from './StaleBadge.vue'
import { useUiStore } from '@/stores/ui'
import { buildTree, childrenOf } from '@/data/query'
import type { Page } from '@/data/types'

type DropMode = 'before' | 'after' | 'inside'

interface Row {
  page: Page
  depth: number
  kids: Page[]
}

/**
 * Árvore de páginas de dois níveis. Arrastar sobre a borda de uma linha
 * reordena; arrastar sobre o meio de uma página de primeiro nível transforma
 * a arrastada em filha dela. O estado expandido é persistido no store de UI.
 */
const props = withDefaults(
  defineProps<{
    /** Todas as páginas do espaço (ou de todos os espaços). */
    pages: Page[]
    spaceId?: number
    selectedId?: number | null
    /** Destino do link de cada página. Sem isso, a linha vira um botão. */
    linkTo?: (page: Page) => string
    /** Liga o arrastar para reordenar e para trocar de pai. */
    draggable?: boolean
    showStatus?: boolean
    emptyLabel?: string
  }>(),
  { draggable: false, showStatus: false, selectedId: null }
)

const emit = defineEmits<{
  select: [page: Page]
  move: [id: number, parentId: number | null, index: number]
}>()

const { t } = useI18n()
const ui = useUiStore()

const dragId = ref<number | null>(null)
const over = ref<{ id: number; mode: DropMode } | null>(null)

const tree = computed(() => buildTree(props.pages, props.spaceId))

/** A árvore de dois níveis achatada em linhas, respeitando o estado expandido. */
const rows = computed<Row[]>(() => {
  const out: Row[] = []
  for (const node of tree.value) {
    out.push({ page: node.page, depth: 0, kids: node.children })
    if (node.children.length > 0 && ui.isExpanded(node.page.id)) {
      for (const kid of node.children) out.push({ page: kid, depth: 1, kids: childrenOf(props.pages, kid.id) })
    }
  }
  return out
})

function modeFor(e: DragEvent, target: Page): DropMode {
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = (e.clientY - box.top) / box.height
  const nestable =
    target.parentId === null && dragId.value !== null && childrenOf(props.pages, dragId.value).length === 0
  if (!nestable) return ratio < 0.5 ? 'before' : 'after'
  if (ratio < 0.3) return 'before'
  if (ratio > 0.7) return 'after'
  return 'inside'
}

function canDrop(target: Page, mode: DropMode): boolean {
  if (dragId.value === null || dragId.value === target.id) return false
  const dragged = props.pages.find((p) => p.id === dragId.value)
  if (!dragged || dragged.spaceId !== target.spaceId) return false
  // Não dá para soltar dentro do próprio ramo.
  if (target.parentId === dragId.value) return false
  if (mode === 'inside') {
    if (target.parentId !== null) return false
    if (childrenOf(props.pages, dragId.value).length > 0) return false
  }
  return true
}

function indicatorFor(page: Page): string {
  if (over.value?.id !== page.id) return ''
  if (over.value.mode === 'before') return 'border-t-2 border-t-brand-500'
  if (over.value.mode === 'after') return 'border-b-2 border-b-brand-500'
  return 'ring-2 ring-brand-500'
}

function onDragStart(e: DragEvent, page: Page) {
  if (!props.draggable) return
  dragId.value = page.id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(page.id))
  }
}

function onDragEnd() {
  dragId.value = null
  over.value = null
}

function onDragOver(e: DragEvent, page: Page) {
  if (!props.draggable || dragId.value === null) return
  const next = modeFor(e, page)
  if (!canDrop(page, next)) return
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
  over.value = { id: page.id, mode: next }
}

function onDragLeave(page: Page) {
  if (over.value?.id === page.id) over.value = null
}

function onDrop(e: DragEvent, target: Page) {
  e.preventDefault()
  const mode = modeFor(e, target)
  if (dragId.value === null || !canDrop(target, mode)) {
    dragId.value = null
    over.value = null
    return
  }
  if (mode === 'inside') {
    emit('move', dragId.value, target.id, childrenOf(props.pages, target.id).length)
  } else {
    const siblings = props.pages
      .filter((p) => p.parentId === target.parentId && p.spaceId === target.spaceId && p.id !== dragId.value)
      .sort((a, b) => a.order - b.order)
    const idx = siblings.findIndex((p) => p.id === target.id)
    emit('move', dragId.value, target.parentId, mode === 'before' ? idx : idx + 1)
  }
  dragId.value = null
  over.value = null
}

function nudge(page: Page, direction: -1 | 1) {
  const siblings = props.pages
    .filter((p) => p.parentId === page.parentId && p.spaceId === page.spaceId)
    .sort((a, b) => a.order - b.order)
  const idx = siblings.findIndex((p) => p.id === page.id)
  const target = idx + direction
  if (target < 0 || target >= siblings.length) return
  emit('move', page.id, page.parentId, target)
}
</script>
