<template>
  <RouterLink
    :to="`/pagina/${page.slug}`"
    class="group flex h-full flex-col rounded-2xl border border-themed surface-card p-5 transition hover:-translate-y-0.5 hover:shadow-theme-md"
  >
    <span v-if="space" class="inline-flex items-center gap-1.5 text-xs font-medium" :style="{ color: space.color }">
      <IconBase :name="space.icon" :size="13" />
      {{ space.name }}
    </span>
    <h3 class="mt-2 font-semibold text-heading group-hover:text-brand-600 dark:group-hover:text-brand-400">
      {{ page.title }}
    </h3>
    <p class="mt-2 line-clamp-3 flex-1 text-sm text-muted">{{ page.excerpt }}</p>
    <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      <span class="inline-flex items-center gap-1">
        <IconBase name="clock" :size="13" />
        {{ t('common.readingMinutes', { count: readingMinutes(page) }) }}
      </span>
      <span v-if="showViews" class="inline-flex items-center gap-1">
        <IconBase name="eye" :size="13" />
        {{ formatNumber(page.views, locale) }}
      </span>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { readingMinutes } from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { Page, Space } from '@/data/types'

withDefaults(
  defineProps<{
    page: Page
    space?: Space
    /** Mostra o número de leituras no rodapé. */
    showViews?: boolean
  }>(),
  { showViews: true }
)

const { t, locale } = useI18n()
</script>
