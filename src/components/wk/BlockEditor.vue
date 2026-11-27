<template>
  <div class="space-y-4">
    <div v-for="(block, index) in blocks" :key="index" class="rounded-xl border border-themed p-4">
      <div class="mb-3 flex items-center justify-between gap-2">
        <select
          :value="block.type"
          class="focus-ring h-8 rounded-lg border border-themed bg-transparent px-2 text-xs font-medium text-body"
          @change="emit('change', index, emptyBlock(($event.target as HTMLSelectElement).value as BlockType))"
        >
          <option v-for="tp in TYPES" :key="tp.type" :value="tp.type">{{ t(`editor.blocks.${tp.type}`) }}</option>
        </select>
        <div class="flex items-center gap-1">
          <button
            type="button"
            :disabled="index === 0"
            :aria-label="t('editor.moveUp')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            @click="emit('move', index, -1)"
          >
            <IconBase name="arrow-up" :size="15" />
          </button>
          <button
            type="button"
            :disabled="index === blocks.length - 1"
            :aria-label="t('editor.moveDown')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            @click="emit('move', index, 1)"
          >
            <IconBase name="arrow-down" :size="15" />
          </button>
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            @click="emit('remove', index)"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </div>

      <!-- Lista -->
      <div v-if="block.type === 'list'" class="space-y-2">
        <div v-for="(item, j) in block.items ?? []" :key="j" class="flex gap-2">
          <input
            :value="item"
            :class="control"
            :placeholder="t('editor.listItem')"
            @input="setItem(index, block, j, ($event.target as HTMLInputElement).value)"
          />
          <button
            type="button"
            :aria-label="t('common.remove')"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
            @click="emit('change', index, { ...block, items: (block.items ?? []).filter((_, k) => k !== j) })"
          >
            <IconBase name="x" :size="15" />
          </button>
        </div>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
          @click="emit('change', index, { ...block, items: [...(block.items ?? []), ''] })"
        >
          <IconBase name="plus" :size="13" />
          {{ t('editor.addListItem') }}
        </button>
      </div>

      <!-- Tabela -->
      <div v-else-if="block.type === 'table'" class="space-y-3">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <tbody>
              <tr v-for="(row, j) in block.rows ?? []" :key="j">
                <td v-for="(cell, k) in row" :key="k" class="p-1">
                  <input
                    :value="cell"
                    :class="`${control} ${j === 0 ? 'font-semibold' : ''}`"
                    :placeholder="j === 0 ? t('editor.tableHeader') : t('editor.tableCell')"
                    @input="setCell(index, block, j, k, ($event.target as HTMLInputElement).value)"
                  />
                </td>
                <td class="p-1">
                  <button
                    type="button"
                    :aria-label="t('editor.removeRow')"
                    class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                    @click="removeRow(index, block, j)"
                  >
                    <IconBase name="minus" :size="15" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
            @click="addRow(index, block)"
          >
            <IconBase name="plus" :size="13" />
            {{ t('editor.addRow') }}
          </button>
          <button
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
            @click="addColumn(index, block)"
          >
            <IconBase name="plus" :size="13" />
            {{ t('editor.addColumn') }}
          </button>
          <button
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
            @click="removeColumn(index, block, ((block.rows ?? [[]])[0]?.length ?? 1) - 1)"
          >
            <IconBase name="minus" :size="13" />
            {{ t('editor.removeColumn') }}
          </button>
        </div>
      </div>

      <!-- Destaque -->
      <div v-else-if="block.type === 'callout'" class="space-y-3">
        <div class="flex flex-wrap gap-2">
          <button
            v-for="tone in TONES"
            :key="tone"
            type="button"
            :class="`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
              (block.tone ?? 'info') === tone ? TONE_CLASS[tone] : 'border-themed text-muted hover:text-body'
            }`"
            @click="emit('change', index, { ...block, tone })"
          >
            {{ t(`callout.${tone}`) }}
          </button>
        </div>
        <textarea
          :value="block.text ?? ''"
          :rows="3"
          :class="control"
          :placeholder="t('editor.placeholders.callout')"
          @input="emit('change', index, { ...block, text: ($event.target as HTMLTextAreaElement).value })"
        />
      </div>

      <!-- Título -->
      <input
        v-else-if="block.type === 'heading'"
        :value="block.text ?? ''"
        :class="`${control} font-semibold`"
        :placeholder="t('editor.placeholders.heading')"
        @input="emit('change', index, { ...block, text: ($event.target as HTMLInputElement).value })"
      />

      <!-- Parágrafo / citação / código -->
      <div v-else class="space-y-2">
        <input
          v-if="block.type === 'code'"
          :value="block.lang ?? ''"
          :class="control"
          :placeholder="t('editor.codeLang')"
          @input="emit('change', index, { ...block, lang: ($event.target as HTMLInputElement).value })"
        />
        <textarea
          :value="block.text ?? ''"
          :rows="block.type === 'code' ? 6 : 4"
          :class="`${control} ${block.type === 'code' ? 'font-mono' : ''}`"
          :placeholder="t(`editor.placeholders.${block.type}`)"
          @input="emit('change', index, { ...block, text: ($event.target as HTMLTextAreaElement).value })"
        />
      </div>
    </div>

    <div class="flex flex-wrap gap-2 border-t border-themed pt-4">
      <span class="self-center text-xs tracking-wider uppercase text-muted">{{ t('editor.addBlock') }}</span>
      <button
        v-for="tp in TYPES"
        :key="tp.type"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('add', emptyBlock(tp.type))"
      >
        <IconBase :name="tp.icon" :size="14" />
        {{ t(`editor.blocks.${tp.type}`) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { emptyBlock } from '@/stores/editor'
import type { Block, BlockType, CalloutTone } from '@/data/types'

const TYPES: { type: BlockType; icon: string }[] = [
  { type: 'paragraph', icon: 'file-text' },
  { type: 'heading', icon: 'list' },
  { type: 'list', icon: 'list' },
  { type: 'quote', icon: 'message-circle' },
  { type: 'code', icon: 'copy' },
  { type: 'callout', icon: 'info' },
  { type: 'table', icon: 'grid' },
]

const TONES: CalloutTone[] = ['info', 'sucesso', 'aviso', 'perigo']

const TONE_CLASS: Record<CalloutTone, string> = {
  info: 'border-blue-light-300 text-blue-light-500',
  sucesso: 'border-success-300 text-success-600',
  aviso: 'border-warning-300 text-warning-600',
  perigo: 'border-error-300 text-error-500',
}

/** Editor de corpo em blocos: tipo, conteúdo e ordem de cada bloco. */
defineProps<{ blocks: Block[] }>()

const emit = defineEmits<{
  change: [index: number, block: Block]
  add: [block: Block]
  remove: [index: number]
  move: [index: number, direction: -1 | 1]
}>()

const { t } = useI18n()

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted'

function setItem(index: number, block: Block, at: number, value: string) {
  const items = [...(block.items ?? [])]
  items[at] = value
  emit('change', index, { ...block, items })
}

function setCell(index: number, block: Block, row: number, col: number, value: string) {
  const rows = (block.rows ?? []).map((r, i) => (i === row ? r.map((c, j) => (j === col ? value : c)) : r))
  emit('change', index, { ...block, rows })
}

function addRow(index: number, block: Block) {
  const rows = block.rows ?? [[]]
  const cols = rows[0]?.length ?? 2
  emit('change', index, { ...block, rows: [...rows, new Array(cols).fill('')] })
}

function addColumn(index: number, block: Block) {
  const rows = (block.rows ?? [[]]).map((r) => [...r, ''])
  emit('change', index, { ...block, rows })
}

function removeRow(index: number, block: Block, row: number) {
  const rows = (block.rows ?? []).filter((_, i) => i !== row)
  emit('change', index, { ...block, rows: rows.length ? rows : [['', '']] })
}

function removeColumn(index: number, block: Block, col: number) {
  const rows = (block.rows ?? []).map((r) => (r.length > 1 ? r.filter((_, j) => j !== col) : r))
  emit('change', index, { ...block, rows })
}
</script>
