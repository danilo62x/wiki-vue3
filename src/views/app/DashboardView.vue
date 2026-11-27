<template>
  <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
    <template #action>
      <RouterLink
        to="/app/paginas/nova"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="plus" :size="16" />
        {{ t('pagesAdmin.new') }}
      </RouterLink>
    </template>
  </PageHeader>

  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <KpiCard
      :title="t('dashboard.kpi.pages')"
      :value="wiki.pages.length"
      icon="file-text"
      accent="brand"
      :hint="t('dashboard.kpi.pagesHint', { count: wiki.spaces.length })"
    />
    <KpiCard
      :title="t('dashboard.kpi.drafts')"
      :value="drafts"
      icon="edit"
      accent="warning"
      :hint="t('dashboard.kpi.draftsHint')"
    />
    <KpiCard
      :title="t('dashboard.kpi.comments')"
      :value="open"
      icon="message-circle"
      accent="info"
      :hint="t('dashboard.kpi.commentsHint')"
    />
    <KpiCard
      :title="t('dashboard.kpi.stale')"
      :value="stale"
      icon="alert-triangle"
      accent="error"
      :hint="t('dashboard.kpi.staleHint')"
    />
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-3">
    <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6 xl:col-span-2">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.views') }}</h2>
        <span class="text-xs text-muted">{{ t('dashboard.charts.lastMonths', { count: 8 }) }}</span>
      </div>
      <div class="mt-4">
        <ApexChart type="area" :height="300" :series="viewsSeries" :options="viewsOptions" />
      </div>
    </div>

    <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.charts.edits') }}</h2>
      <div class="mt-4">
        <ApexChart type="bar" :height="300" :series="editsSeries" :options="editsOptions" />
      </div>
    </div>
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-3">
    <!-- Espaços -->
    <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.bySpace.title') }}</h2>
        <RouterLink to="/app/espacos" class="text-xs font-medium text-brand-600 dark:text-brand-400">
          {{ t('common.viewAll') }}
        </RouterLink>
      </div>
      <ul class="mt-5 space-y-4">
        <li v-for="row in stats" :key="row.space.id">
          <div class="flex items-center justify-between gap-2 text-sm">
            <span class="inline-flex items-center gap-2 truncate text-body">
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
                :style="{ backgroundColor: row.space.color }"
              >
                <IconBase :name="row.space.icon" :size="13" />
              </span>
              {{ row.space.name }}
            </span>
            <span class="shrink-0 font-medium text-heading">{{ row.pages }}</span>
          </div>
          <div class="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              class="h-full rounded-full"
              :style="{ width: `${(row.pages / maxPages) * 100}%`, backgroundColor: row.space.color }"
            />
          </div>
          <p class="mt-1 text-xs text-muted">
            {{ t('dashboard.bySpace.views', { count: row.views, formatted: formatNumber(row.views, locale) }) }}
            <template v-if="row.stale > 0"> · {{ t('dashboard.bySpace.stale', { count: row.stale }) }}</template>
          </p>
        </li>
      </ul>
    </div>

    <!-- Mais lidas -->
    <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.popular') }}</h2>
      <ul class="mt-4 divide-y divide-[color:var(--tx-border)]">
        <li v-for="page in popular" :key="page.id" class="flex items-center justify-between gap-3 py-3">
          <RouterLink :to="`/app/paginas/${page.id}`" class="min-w-0">
            <p class="truncate text-sm font-medium text-heading">{{ page.title }}</p>
            <p class="truncate text-xs text-muted">{{ spaceById(wiki.spaces, page.spaceId)?.name }}</p>
          </RouterLink>
          <span class="shrink-0 text-xs text-muted">{{ formatNumber(page.views, locale) }}</span>
        </li>
      </ul>
    </div>

    <!-- Edições recentes -->
    <div class="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.recent') }}</h2>
        <RouterLink to="/app/paginas" class="text-xs font-medium text-brand-600 dark:text-brand-400">
          {{ t('common.viewAll') }}
        </RouterLink>
      </div>
      <ul class="mt-4 divide-y divide-[color:var(--tx-border)]">
        <li v-for="page in latest" :key="page.id" class="flex items-center gap-3 py-3">
          <Avatar
            :src="memberById(wiki.members, page.authorId)?.avatar"
            :name="memberById(wiki.members, page.authorId)?.name"
            size="xs"
          />
          <RouterLink :to="`/app/paginas/${page.id}`" class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-heading">{{ page.title }}</p>
            <p class="truncate text-xs text-muted">
              {{ formatDate(page.updatedAt, locale) }} · {{ memberById(wiki.members, page.authorId)?.name }}
            </p>
          </RouterLink>
          <PagePill :status="page.status" />
        </li>
      </ul>
    </div>
  </div>

  <!-- Fila de revisão -->
  <div class="mt-6 rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
    <div class="flex items-center justify-between">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.reviewQueue') }}</h2>
      <RouterLink to="/app/revisoes" class="text-xs font-medium text-brand-600 dark:text-brand-400">
        {{ t('common.viewAll') }}
      </RouterLink>
    </div>
    <div class="mt-4 overflow-x-auto">
      <table class="w-full min-w-[560px] text-sm">
        <thead>
          <tr class="border-b border-themed text-left text-xs tracking-wider text-muted uppercase">
            <th class="py-2 pr-4 font-medium">{{ t('reviews.page') }}</th>
            <th class="py-2 pr-4 font-medium">{{ t('reviews.space') }}</th>
            <th class="py-2 pr-4 font-medium">{{ t('reviews.owner') }}</th>
            <th class="py-2 pr-4 font-medium">{{ t('reviews.status') }}</th>
            <th class="py-2 text-right font-medium">{{ t('reviews.overdue') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[color:var(--tx-border)]">
          <tr v-for="row in queue" :key="row.page.id">
            <td class="py-3 pr-4">
              <RouterLink :to="`/app/paginas/${row.page.id}`" class="font-medium text-heading hover:text-brand-600">
                {{ row.page.title }}
              </RouterLink>
            </td>
            <td class="py-3 pr-4 text-muted">{{ spaceById(wiki.spaces, row.page.spaceId)?.name }}</td>
            <td class="py-3 pr-4 text-body">{{ memberById(wiki.members, row.page.authorId)?.name ?? '—' }}</td>
            <td class="py-3 pr-4"><StaleBadge :page="row.page" show-fresh /></td>
            <td class="py-3 text-right text-muted">
              {{ row.daysOverdue > 0 ? t('reviews.days', { count: row.daysOverdue }) : '—' }}
            </td>
          </tr>
          <tr v-if="queue.length === 0">
            <td colspan="5" class="py-6 text-center text-muted">{{ t('reviews.emptyTitle') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <p class="mt-6 text-xs text-muted">
    {{ t('dashboard.totalViews', { formatted: formatNumber(totalViews(wiki.pages), locale) }) }}
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/wk/KpiCard.vue'
import PagePill from '@/components/wk/PagePill.vue'
import StaleBadge from '@/components/wk/StaleBadge.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { formatCompact, formatDate, formatNumber } from '@/lib/format'
import {
  countByStatus,
  memberById,
  openComments,
  popularPages,
  recentlyUpdated,
  reviewQueue,
  spaceById,
  spaceStats,
  staleCount,
  totalViews,
} from '@/data/query'
import { EDITS_SERIES, VIEWS_SERIES } from '@/data/mock'

const { t, locale } = useI18n()
usePageTitle(() => t('appNav.dashboard'))

const wiki = useWikiStore()

const drafts = computed(() => countByStatus(wiki.pages, 'rascunho'))
const open = computed(() => openComments(wiki.comments).length)
const stale = computed(() => staleCount(wiki.pages))
const queue = computed(() => reviewQueue(wiki.pages).slice(0, 5))
const popular = computed(() => popularPages(wiki.pages, 5))
const latest = computed(() => recentlyUpdated(wiki.pages, 5))
const stats = computed(() => spaceStats(wiki.spaces, wiki.pages))
const maxPages = computed(() => Math.max(1, ...stats.value.map((s) => s.pages)))

const viewsSeries = computed(() => [
  { name: t('dashboard.charts.viewsSeries'), data: VIEWS_SERIES.map((p) => p.value) },
])
const viewsOptions = computed(() => ({
  xaxis: { categories: VIEWS_SERIES.map((p) => p.label) },
  yaxis: { labels: { formatter: (v: number) => formatCompact(v, locale.value) } },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
}))

const editsSeries = computed(() => [
  { name: t('dashboard.charts.editsSeries'), data: EDITS_SERIES.map((p) => p.value) },
])
const editsOptions = {
  xaxis: { categories: EDITS_SERIES.map((p) => p.label) },
  plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
}
</script>
