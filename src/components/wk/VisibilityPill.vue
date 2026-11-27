<template>
  <Badge
    :color="visibility === 'publico' ? 'brand' : 'gray'"
    :icon="visibility === 'publico' ? 'globe' : 'lock'"
  >
    {{ t(`visibility.${visibility}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { SpaceVisibility } from '@/data/types'

defineProps<{ visibility: SpaceVisibility }>()

const { t } = useI18n()
</script>
