<template>
  <li class="rounded-2xl border border-themed surface-card p-5 transition hover:shadow-theme-sm">
    <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
      <span v-if="space" class="inline-flex items-center gap-1.5 font-medium" :style="{ color: space.color }">
        <IconBase :name="space.icon" :size="13" />
        {{ space.name }}
      </span>
      <template v-if="parent">
        <IconBase name="chevron-right" :size="12" />
        <span>{{ parent.title }}</span>
      </template>
    </div>

    <h3 class="mt-1.5 text-lg font-semibold text-heading">
      <RouterLink :to="`/pagina/${hit.page.slug}`" class="hover:text-brand-600 dark:hover:text-brand-400">
        {{ hit.page.title }}
      </RouterLink>
    </h3>

    <p class="mt-2 text-sm leading-relaxed text-muted">
      <template v-if="hit.snippet.match">
        {{ hit.snippet.before
        }}<mark class="rounded bg-brand-100 px-0.5 text-brand-700 dark:bg-brand-500/25 dark:text-brand-300">{{
          hit.snippet.match
        }}</mark>{{ hit.snippet.after }}
      </template>
      <template v-else>{{ hit.page.excerpt }}</template>
    </p>

    <div class="mt-3 flex flex-wrap items-center gap-2">
      <Badge v-for="tag in hit.page.tags" :key="tag" color="gray">{{ tag }}</Badge>
      <span class="inline-flex items-center gap-1 text-xs text-muted">
        <IconBase name="clock" :size="13" />
        {{ t('common.readingMinutes', { count: readingMinutes(hit.page) }) }}
      </span>
    </div>
  </li>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import { readingMinutes, type SearchHit } from '@/data/query'
import type { Page, Space } from '@/data/types'

/** Uma linha de resultado da busca, com o trecho e o termo destacado. */
defineProps<{
  hit: SearchHit
  space?: Space
  /** Página-pai, mostrada na trilha do resultado. */
  parent?: Page
}>()

const { t } = useI18n()
</script>
