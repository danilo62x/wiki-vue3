<template>
  <EmptyState
    v-if="ordered.length === 0"
    icon="clock"
    :title="t('history.emptyTitle')"
    :description="t('history.emptyDesc')"
  />

  <div v-else class="grid gap-6 lg:grid-cols-5">
    <!-- Lista de versões -->
    <div class="lg:col-span-2">
      <p class="mb-3 text-xs font-semibold tracking-wider uppercase text-muted">{{ t('history.versions') }}</p>
      <ul class="space-y-2">
        <li v-for="revision in ordered" :key="revision.id">
          <button
            type="button"
            :class="`w-full rounded-xl border p-3 text-left transition ${
              revision.id === selectedId
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                : 'border-themed hover:bg-gray-50 dark:hover:bg-white/5'
            }`"
            @click="selectedId = revision.id"
          >
            <div class="flex items-center gap-2">
              <Avatar
                :src="memberById(members, revision.authorId)?.avatar"
                :name="memberById(members, revision.authorId)?.name"
                size="xs"
              />
              <span class="truncate text-sm font-medium text-heading">
                {{ memberById(members, revision.authorId)?.name ?? '—' }}
              </span>
              <span class="ml-auto shrink-0 text-xs text-muted">{{ formatDateTime(revision.at, locale) }}</span>
            </div>
            <p class="mt-1.5 text-sm text-body">{{ revision.summary }}</p>
          </button>
        </li>
      </ul>
    </div>

    <!-- Comparação -->
    <div class="lg:col-span-3">
      <template v-if="selected">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold tracking-wider uppercase text-muted">{{ t('history.compare') }}</span>
            <Badge color="gray">{{ t('history.kind.igual') }}: {{ summary.igual }}</Badge>
            <Badge color="warning">{{ t('history.kind.alterado') }}: {{ summary.alterado }}</Badge>
            <Badge color="error">{{ t('history.kind.removido') }}: {{ summary.removido }}</Badge>
            <Badge color="success">{{ t('history.kind.novo') }}: {{ summary.novo }}</Badge>
          </div>
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="emit('restore', selected.id)"
          >
            <IconBase name="refresh-cw" :size="15" />
            {{ t('history.restore') }}
          </button>
        </div>

        <p class="mb-3 text-xs text-muted">{{ t('history.compareHint') }}</p>

        <ul class="space-y-2">
          <li v-for="(row, i) in rows" :key="i" :class="`rounded-xl border p-3 ${KIND_BORDER[row.kind]}`">
            <div class="mb-2 flex items-center gap-2">
              <Badge :color="KIND_COLOR[row.kind]" dot>{{ t(`history.kind.${row.kind}`) }}</Badge>
              <span class="text-[11px] tracking-wider uppercase text-muted">
                {{ t(`editor.blocks.${(row.after ?? row.before)?.type ?? 'paragraph'}`) }}
              </span>
            </div>
            <div v-if="row.kind === 'alterado'" class="space-y-2 text-sm">
              <p class="line-clamp-3 text-muted line-through decoration-error-400/60">
                {{ blockText(row.before!) }}
              </p>
              <p class="line-clamp-4 text-body">{{ blockText(row.after!) }}</p>
            </div>
            <p
              v-else
              :class="`line-clamp-4 text-sm ${
                row.kind === 'removido' ? 'text-muted line-through decoration-error-400/60' : 'text-body'
              }`"
            >
              {{ blockText((row.after ?? row.before)!) }}
            </p>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { blockText, diffBlocks, diffSummary, memberById } from '@/data/query'
import { formatDateTime } from '@/lib/format'
import type { Block, DiffKind, Member, Revision } from '@/data/types'

const KIND_COLOR: Record<DiffKind, 'gray' | 'warning' | 'error' | 'success'> = {
  igual: 'gray',
  alterado: 'warning',
  removido: 'error',
  novo: 'success',
}

const KIND_BORDER: Record<DiffKind, string> = {
  igual: 'border-themed',
  alterado: 'border-warning-300 dark:border-warning-500/40',
  removido: 'border-error-300 dark:border-error-500/40',
  novo: 'border-success-300 dark:border-success-500/40',
}

/** Histórico com comparação bloco a bloco entre uma versão e o corpo atual. */
const props = defineProps<{
  revisions: Revision[]
  /** Corpo atual da página — o lado direito da comparação. */
  current: Block[]
  members: Member[]
}>()

const emit = defineEmits<{ restore: [revisionId: number] }>()

const { t, locale } = useI18n()

const ordered = computed(() => [...props.revisions].sort((a, b) => b.at.localeCompare(a.at)))

const selectedId = ref<number | null>(ordered.value[0]?.id ?? null)

const selected = computed(() => ordered.value.find((r) => r.id === selectedId.value) ?? null)

const rows = computed(() => (selected.value ? diffBlocks(selected.value.blocksBefore, props.current) : []))

const summary = computed(() => diffSummary(rows.value))

watch(ordered, (list) => {
  if (!list.some((r) => r.id === selectedId.value)) selectedId.value = list[0]?.id ?? null
})
</script>
