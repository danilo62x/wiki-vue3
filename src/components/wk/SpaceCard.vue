<template>
  <RouterLink
    :to="`/espaco/${space.slug}`"
    class="group flex h-full flex-col rounded-2xl border border-themed surface-card p-5 shadow-theme-sm transition hover:-translate-y-0.5 hover:shadow-theme-md md:p-6"
  >
    <div class="flex items-start justify-between gap-3">
      <span
        class="flex h-12 w-12 items-center justify-center rounded-xl text-white"
        :style="{ backgroundColor: space.color }"
      >
        <IconBase :name="space.icon" :size="22" />
      </span>
      <VisibilityPill :visibility="space.visibility" />
    </div>
    <h3 class="mt-5 text-lg font-semibold text-heading group-hover:text-brand-600 dark:group-hover:text-brand-400">
      {{ space.name }}
    </h3>
    <p class="mt-2 line-clamp-3 flex-1 text-sm text-muted">{{ space.description }}</p>
    <p class="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400">
      {{ t('spaces.pageCount', { count }) }}
      <IconBase name="arrow-right" :size="14" />
    </p>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import VisibilityPill from './VisibilityPill.vue'
import type { Space } from '@/data/types'

const props = defineProps<{
  space: Space
  /** Total de páginas publicadas mostrado no rodapé do cartão. */
  pages?: number
}>()

const { t } = useI18n()

const count = computed(() => props.pages ?? props.space.pageCount)
</script>
