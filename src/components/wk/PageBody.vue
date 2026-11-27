<template>
  <div class="space-y-6">
    <template v-for="(block, i) in blocks" :key="i">
      <h2
        v-if="block.type === 'heading'"
        :id="anchors ? anchorById.get(i) : undefined"
        class="scroll-mt-24 pt-2 text-xl font-bold text-heading sm:text-2xl"
      >
        {{ block.text }}
      </h2>

      <blockquote
        v-else-if="block.type === 'quote'"
        class="border-l-4 border-brand-500 py-1 pl-5 text-lg leading-relaxed text-heading italic"
      >
        {{ block.text }}
      </blockquote>

      <ul v-else-if="block.type === 'list'" class="space-y-2 pl-5">
        <li
          v-for="(item, j) in block.items ?? []"
          :key="j"
          class="list-disc text-base leading-relaxed text-body marker:text-brand-500"
        >
          {{ item }}
        </li>
      </ul>

      <div v-else-if="block.type === 'code'" class="overflow-hidden rounded-xl border border-themed">
        <div
          v-if="block.lang"
          class="border-b border-themed bg-gray-50 px-4 py-1.5 text-[11px] tracking-wider uppercase text-muted dark:bg-gray-900"
        >
          {{ block.lang }}
        </div>
        <pre class="overflow-x-auto bg-gray-50 p-4 text-sm leading-relaxed text-body dark:bg-gray-900"><code>{{
          block.text
        }}</code></pre>
      </div>

      <div v-else-if="block.type === 'callout'" :class="`flex gap-3 rounded-xl border p-4 ${CALLOUT[block.tone ?? 'info'].wrap}`">
        <IconBase
          :name="CALLOUT[block.tone ?? 'info'].icon"
          :size="20"
          :class-name="`mt-0.5 ${CALLOUT[block.tone ?? 'info'].color}`"
        />
        <div class="min-w-0">
          <p :class="`text-xs font-semibold tracking-wider uppercase ${CALLOUT[block.tone ?? 'info'].color}`">
            {{ t(`callout.${block.tone ?? 'info'}`) }}
          </p>
          <p class="mt-1 text-sm leading-relaxed text-body">{{ block.text }}</p>
        </div>
      </div>

      <div v-else-if="block.type === 'table'" class="overflow-x-auto rounded-xl border border-themed">
        <table class="w-full min-w-[420px] text-left text-sm">
          <thead v-if="(block.rows ?? [])[0]">
            <tr class="border-b border-themed bg-gray-50 dark:bg-gray-900">
              <th v-for="(cell, j) in (block.rows ?? [])[0]" :key="j" class="px-4 py-2.5 font-semibold text-heading">
                {{ cell }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[color:var(--tx-border)]">
            <tr v-for="(row, j) in (block.rows ?? []).slice(1)" :key="j">
              <td v-for="(cell, k) in row" :key="k" class="px-4 py-2.5 align-top text-body">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-else class="text-base leading-relaxed text-body">{{ block.text }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { tocFromBlocks } from '@/data/query'
import type { Block, CalloutTone } from '@/data/types'

const CALLOUT: Record<CalloutTone, { wrap: string; icon: string; color: string }> = {
  info: {
    wrap: 'border-blue-light-200 bg-blue-light-50 dark:border-blue-light-500/30 dark:bg-blue-light-500/10',
    icon: 'info',
    color: 'text-blue-light-500',
  },
  sucesso: {
    wrap: 'border-success-200 bg-success-50 dark:border-success-500/30 dark:bg-success-500/10',
    icon: 'check-circle',
    color: 'text-success-600',
  },
  aviso: {
    wrap: 'border-warning-200 bg-warning-50 dark:border-warning-500/30 dark:bg-warning-500/10',
    icon: 'alert-triangle',
    color: 'text-warning-600',
  },
  perigo: {
    wrap: 'border-error-200 bg-error-50 dark:border-error-500/30 dark:bg-error-500/10',
    icon: 'shield',
    color: 'text-error-500',
  },
}

/** Renderiza o corpo de uma página a partir dos blocos. */
const props = withDefaults(
  defineProps<{
    blocks: Block[]
    /** Coloca o id da âncora nos títulos (usado pelo sumário lateral). */
    anchors?: boolean
  }>(),
  { anchors: true }
)

const { t } = useI18n()

const anchorById = computed(() => new Map(tocFromBlocks(props.blocks).map((item) => [item.blockIndex, item.id])))
</script>
