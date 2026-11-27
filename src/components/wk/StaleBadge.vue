<template>
  <Badge v-if="stale" color="error" icon="alert-triangle">
    {{ t('review.staleBy', { count: overdue }) }}
  </Badge>
  <Badge v-else-if="showFresh" color="success" icon="check-circle">
    {{ t('review.upToDate') }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { daysOverdue, isStale } from '@/data/query'
import type { Page } from '@/data/types'

/**
 * Badge de página desatualizada — derivado de `lastReviewedAt + reviewEveryDays`.
 * É o mesmo cálculo usado pela fila de revisões.
 */
const props = withDefaults(
  defineProps<{
    page: Page
    showFresh?: boolean
  }>(),
  { showFresh: false }
)

const { t } = useI18n()

const stale = computed(() => isStale(props.page))
const overdue = computed(() => daysOverdue(props.page))
</script>
