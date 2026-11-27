<template>
  <PageHeader
    :title="t('reviews.title')"
    :subtitle="t('reviews.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('reviews.title') }]"
  />

  <div class="grid gap-4 sm:grid-cols-3">
    <KpiCard
      :title="t('reviews.kpi.stale')"
      :value="staleCount(wiki.pages)"
      icon="alert-triangle"
      accent="error"
      :hint="t('reviews.kpi.staleHint')"
    />
    <KpiCard
      :title="t('reviews.kpi.queue')"
      :value="queue.length"
      icon="clock"
      accent="warning"
      :hint="t('reviews.kpi.queueHint')"
    />
    <KpiCard
      :title="t('reviews.kpi.worst')"
      :value="worst ? t('reviews.days', { count: worst.daysOverdue }) : '—'"
      icon="trending-down"
      accent="info"
      :hint="worst ? worst.page.title : t('reviews.kpi.worstEmpty')"
    />
  </div>

  <div class="mt-6">
    <FilterBar :searchable="false">
      <FilterSelect
        :label="t('reviews.owner')"
        :value="String(ownerId)"
        @update:value="ownerId = $event === 'all' ? 'all' : Number($event)"
      >
        <option value="all">{{ t('common.all') }}</option>
        <option v-for="m in wiki.members" :key="m.id" :value="String(m.id)">{{ m.name }}</option>
      </FilterSelect>
      <FilterSelect
        :label="t('reviews.space')"
        :value="String(spaceId)"
        @update:value="spaceId = $event === 'all' ? 'all' : Number($event)"
      >
        <option value="all">{{ t('common.all') }}</option>
        <option v-for="s in wiki.spaces" :key="s.id" :value="String(s.id)">{{ s.name }}</option>
      </FilterSelect>
    </FilterBar>
  </div>

  <EmptyState
    v-if="queue.length === 0"
    icon="check-circle"
    :title="t('reviews.emptyTitle')"
    :description="t('reviews.emptyDesc')"
  />
  <div v-else class="surface-card overflow-hidden rounded-2xl border">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr class="border-b border-themed text-xs tracking-wider text-muted uppercase">
            <th class="px-5 py-3 font-medium">{{ t('reviews.page') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('reviews.space') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('reviews.owner') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('reviews.due') }}</th>
            <th class="px-5 py-3 font-medium">{{ t('reviews.status') }}</th>
            <th class="px-5 py-3 text-right font-medium">{{ t('common.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[color:var(--tx-border)]">
          <tr v-for="row in queue" :key="row.page.id" class="hover:bg-gray-50 dark:hover:bg-white/5">
            <td class="px-5 py-3">
              <RouterLink
                :to="`/app/paginas/${row.page.id}`"
                class="font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
              >
                {{ row.page.title }}
              </RouterLink>
              <p class="mt-0.5 text-xs text-muted">
                {{ t('reviews.everyDays', { count: row.page.reviewEveryDays }) }}
              </p>
            </td>
            <td class="px-5 py-3">
              <span
                v-if="spaceById(wiki.spaces, row.page.spaceId)"
                class="inline-flex items-center gap-1.5 text-xs font-medium"
                :style="{ color: spaceById(wiki.spaces, row.page.spaceId)!.color }"
              >
                <IconBase :name="spaceById(wiki.spaces, row.page.spaceId)!.icon" :size="13" />
                {{ spaceById(wiki.spaces, row.page.spaceId)!.name }}
              </span>
            </td>
            <td class="px-5 py-3">
              <span class="inline-flex items-center gap-2">
                <Avatar
                  :src="memberById(wiki.members, row.page.authorId)?.avatar"
                  :name="memberById(wiki.members, row.page.authorId)?.name"
                  size="xs"
                />
                <span class="text-body">{{ memberById(wiki.members, row.page.authorId)?.name ?? '—' }}</span>
              </span>
            </td>
            <td class="px-5 py-3 text-muted">{{ formatDate(row.dueAt, locale) }}</td>
            <td class="px-5 py-3">
              <span class="flex flex-wrap items-center gap-1.5">
                <StaleBadge :page="row.page" show-fresh />
                <PagePill :status="row.page.status" />
              </span>
            </td>
            <td class="px-5 py-3 text-right">
              <button
                type="button"
                class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                @click="onMarkReviewed(row.page.id)"
              >
                <IconBase name="check-circle" :size="13" />
                {{ t('reviews.markReviewed') }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <p class="mt-4 inline-flex items-center gap-2 text-xs text-muted">
    <IconBase name="info" :size="14" />
    {{ t('reviews.formulaHint') }}
  </p>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import KpiCard from '@/components/wk/KpiCard.vue'
import PagePill from '@/components/wk/PagePill.vue'
import StaleBadge from '@/components/wk/StaleBadge.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { useUiStore } from '@/stores/ui'
import { memberById, reviewQueue, spaceById, staleCount } from '@/data/query'
import { formatDate } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(() => t('reviews.title'))

const wiki = useWikiStore()
const ui = useUiStore()

const ownerId = ref<'all' | number>('all')
const spaceId = ref<'all' | number>('all')

const queue = computed(() =>
  reviewQueue(wiki.pages).filter((row) => {
    if (ownerId.value !== 'all' && row.page.authorId !== ownerId.value) return false
    if (spaceId.value !== 'all' && row.page.spaceId !== spaceId.value) return false
    return true
  })
)

const worst = computed(() => queue.value.filter((row) => row.daysOverdue > 0)[0])

function onMarkReviewed(id: number) {
  wiki.markReviewed(id)
  ui.notifySuccess(t('reviews.marked'))
}
</script>
