<template>
  <div class="rounded-2xl border border-themed surface-card p-5 md:p-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="font-semibold text-heading">{{ t('pageDetail.helpfulTitle') }}</p>
        <p class="mt-1 text-sm text-muted">
          <template v-if="choice === 'yes'">{{ t('pageDetail.helpfulThanks') }}</template>
          <template v-else-if="choice === 'no'">{{ t('pageDetail.helpfulSorry') }}</template>
          <template v-else>
            {{ t('pageDetail.helpfulRate', { rate: helpfulRate(page), count: page.helpful + page.notHelpful }) }}
          </template>
        </p>
      </div>
      <div v-if="!choice" class="flex shrink-0 gap-2">
        <button type="button" :class="btn" @click="send(true)">
          <IconBase name="check-circle" :size="16" />
          {{ t('pageDetail.helpfulYes') }}
        </button>
        <button type="button" :class="btn" @click="send(false)">
          <IconBase name="x" :size="16" />
          {{ t('pageDetail.helpfulNo') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { useWikiStore } from '@/stores/wiki'
import { helpfulRate } from '@/data/query'
import type { Page } from '@/data/types'

/** Bloco "isso foi útil?" do rodapé das páginas públicas. */
const props = defineProps<{ page: Page }>()

const { t } = useI18n()
const wiki = useWikiStore()

const choice = ref<'yes' | 'no' | null>(null)

const btn =
  'inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800'

function send(helpful: boolean) {
  wiki.vote(props.page.id, helpful)
  choice.value = helpful ? 'yes' : 'no'
}
</script>
