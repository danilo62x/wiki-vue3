<template>
  <Badge :color="STATUS_COLOR[status]" dot>{{ t(`pageStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { PageStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const STATUS_COLOR: Record<PageStatus, Color> = {
  rascunho: 'gray',
  publicada: 'success',
  revisar: 'warning',
}

defineProps<{ status: PageStatus }>()

const { t } = useI18n()
</script>
