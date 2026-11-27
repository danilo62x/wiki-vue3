<template>
  <PageHeader
    :title="t('pagesAdmin.title')"
    :subtitle="t('pagesAdmin.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('pagesAdmin.title') }]"
  >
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

  <FilterBar v-model:search="search" :search-placeholder="t('pagesAdmin.searchPlaceholder')">
    <FilterSelect
      :label="t('pagesAdmin.space')"
      :value="String(spaceId)"
      @update:value="spaceId = $event === 'all' ? 'all' : Number($event)"
    >
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="space in wiki.spaces" :key="space.id" :value="String(space.id)">{{ space.name }}</option>
    </FilterSelect>
    <FilterSelect :label="t('common.status')" :value="status" @update:value="status = $event as 'all' | PageStatus">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`pageStatuses.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect
      :label="t('pagesAdmin.author')"
      :value="String(authorId)"
      @update:value="authorId = $event === 'all' ? 'all' : Number($event)"
    >
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="m in wiki.members" :key="m.id" :value="String(m.id)">{{ m.name }}</option>
    </FilterSelect>
  </FilterBar>

  <!-- Com filtro ativo a hierarquia não ajuda: mostramos a lista achatada. -->
  <div v-if="filtering" class="surface-card overflow-hidden rounded-2xl border">
    <div class="border-b border-themed px-5 py-3 text-sm text-muted">
      {{ t('pagesAdmin.count', { count: results.length }) }}
    </div>
    <EmptyState
      v-if="results.length === 0"
      icon="search"
      :title="t('pagesAdmin.emptyTitle')"
      :description="t('pagesAdmin.emptyDesc')"
    />
    <ul v-else class="divide-y divide-[color:var(--tx-border)]">
      <li v-for="page in results" :key="page.id" class="flex flex-wrap items-center gap-3 px-5 py-3">
        <RouterLink :to="`/app/paginas/${page.id}`" class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-heading">{{ page.title }}</p>
          <p class="truncate text-xs text-muted">
            {{ spaceById(wiki.spaces, page.spaceId)?.name
            }}{{ page.parentId !== null ? ` · ${pageById(wiki.pages, page.parentId)?.title ?? ''}` : '' }} ·
            {{ memberById(wiki.members, page.authorId)?.name }} · {{ formatDate(page.updatedAt, locale) }}
          </p>
        </RouterLink>
        <StaleBadge :page="page" />
        <PagePill :status="page.status" />
      </li>
    </ul>
  </div>

  <div v-else class="space-y-6">
    <section v-for="space in visibleSpaces" :key="space.id" class="surface-card rounded-2xl border p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 class="inline-flex items-center gap-2 text-base font-semibold text-heading">
          <span
            class="flex h-8 w-8 items-center justify-center rounded-lg text-white"
            :style="{ backgroundColor: space.color }"
          >
            <IconBase :name="space.icon" :size="16" />
          </span>
          {{ space.name }}
        </h2>
        <span class="text-xs text-muted">
          {{ t('spaces.pageCount', { count: wiki.pages.filter((p) => p.spaceId === space.id).length }) }}
        </span>
      </div>
      <PageTree
        :pages="wiki.pages.filter((p) => p.spaceId === space.id)"
        :space-id="space.id"
        draggable
        show-status
        :link-to="(page) => `/app/paginas/${page.id}`"
        :empty-label="t('pagesAdmin.emptySpace')"
        @move="handleMove"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import PageTree from '@/components/wk/PageTree.vue'
import PagePill from '@/components/wk/PagePill.vue'
import StaleBadge from '@/components/wk/StaleBadge.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { useUiStore } from '@/stores/ui'
import { filterPages, memberById, pageById, spaceById } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { PageStatus } from '@/data/types'

const STATUSES: PageStatus[] = ['rascunho', 'publicada', 'revisar']

const { t, locale } = useI18n()
usePageTitle(() => t('pagesAdmin.title'))

const wiki = useWikiStore()
const ui = useUiStore()

const search = ref('')
const spaceId = ref<'all' | number>('all')
const status = ref<'all' | PageStatus>('all')
const authorId = ref<'all' | number>('all')

const filtering = computed(
  () => search.value.trim() !== '' || status.value !== 'all' || authorId.value !== 'all'
)

const results = computed(() =>
  filterPages(wiki.pages, {
    search: search.value,
    spaceId: spaceId.value,
    status: status.value,
    authorId: authorId.value,
  })
)

const visibleSpaces = computed(() =>
  spaceId.value === 'all' ? wiki.spaces : wiki.spaces.filter((s) => s.id === spaceId.value)
)

function handleMove(id: number, parentId: number | null, index: number) {
  wiki.movePage(id, parentId, index)
  const page = pageById(wiki.pages, id)
  const parent = parentId !== null ? pageById(wiki.pages, parentId) : null
  ui.notifySuccess(
    parent
      ? t('pagesAdmin.movedInto', { title: page?.title ?? '', parent: parent.title })
      : t('pagesAdmin.reordered', { title: page?.title ?? '' })
  )
}
</script>
