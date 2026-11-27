<template>
  <nav v-if="items.length > 0" :aria-label="t('pageDetail.toc')" class="text-sm">
    <p class="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-muted">
      <IconBase name="list" :size="14" />
      {{ t('pageDetail.toc') }}
    </p>
    <ul class="space-y-1 border-l border-themed">
      <li v-for="item in items" :key="item.id">
        <button
          type="button"
          :class="`-ml-px block w-full border-l-2 py-1.5 pl-3 text-left transition ${
            item.id === active
              ? 'border-brand-500 font-medium text-brand-600 dark:text-brand-400'
              : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }`"
          @click="go(item.id)"
        >
          {{ item.text }}
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { TocItem } from '@/data/types'

/**
 * Sumário lateral gerado dos blocos `heading`. Acompanha a rolagem e destaca
 * o último título que passou pelo topo da janela.
 */
const props = withDefaults(
  defineProps<{
    items: TocItem[]
    /** Distância do topo, em pixels, considerada como "título visível". */
    offset?: number
  }>(),
  { offset: 120 }
)

const { t } = useI18n()

const active = ref(props.items[0]?.id ?? '')

const key = computed(() => props.items.map((i) => i.id).join('|'))

function onScroll() {
  if (props.items.length === 0) return
  let current = props.items[0].id
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= props.offset) current = item.id
  }
  active.value = current
}

function go(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.history.replaceState(null, '', `#${id}`)
  active.value = id
}

// Recalcula quando a lista de títulos muda.
watch(key, () => {
  active.value = props.items[0]?.id ?? ''
  onScroll()
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>
