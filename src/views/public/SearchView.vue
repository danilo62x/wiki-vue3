<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <header>
      <p class="text-sm font-semibold tracking-wider text-brand-500 uppercase">{{ t('search.eyebrow') }}</p>
      <h1 class="mt-2 font-bold text-heading text-title-sm">{{ t('search.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('search.subtitle') }}</p>
    </header>

    <form class="mt-8 flex flex-col gap-3 sm:flex-row" @submit.prevent="submit">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="18" />
        </span>
        <input
          v-model="term"
          :placeholder="t('search.placeholder')"
          class="focus-ring h-11 w-full rounded-lg border border-themed surface-card pr-4 pl-11 text-sm text-body"
        />
      </div>
      <select
        :value="spaceParam"
        :class="select"
        @change="update({ espaco: ($event.target as HTMLSelectElement).value })"
      >
        <option value="all">{{ t('search.allSpaces') }}</option>
        <option v-for="space in spaces" :key="space.id" :value="String(space.id)">{{ space.name }}</option>
      </select>
      <select :value="tagParam" :class="select" @change="update({ tag: ($event.target as HTMLSelectElement).value })">
        <option value="all">{{ t('search.allTags') }}</option>
        <option v-for="tag in tags" :key="tag" :value="tag">{{ tag }}</option>
      </select>
      <button
        type="submit"
        class="h-11 shrink-0 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('common.search') }}
      </button>
    </form>

    <p class="mt-6 text-sm text-muted">
      {{
        query
          ? t('search.resultsFor', { count: hits.length, term: query })
          : t('search.allResults', { count: hits.length })
      }}
    </p>

    <EmptyState
      v-if="hits.length === 0"
      icon="search"
      :title="t('search.emptyTitle')"
      :description="t('search.emptyDesc')"
    />
    <ul v-else class="mt-4 space-y-4">
      <SearchHitRow
        v-for="hit in hits"
        :key="hit.page.id"
        :hit="hit"
        :space="spaceById(spaces, hit.page.spaceId)"
        :parent="hit.page.parentId !== null ? pageById(pages, hit.page.parentId) : undefined"
      />
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import SearchHitRow from '@/components/wk/SearchHitRow.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePublicContent } from '@/composables/usePublicContent'
import { allTags, pageById, searchPages, spaceById } from '@/data/query'

const { t } = useI18n()
usePageTitle(() => t('search.title'))

const route = useRoute()
const router = useRouter()
const { spaces, pages } = usePublicContent()

const query = computed(() => String(route.query.q ?? ''))
const spaceParam = computed(() => String(route.query.espaco ?? 'all'))
const tagParam = computed(() => String(route.query.tag ?? 'all'))

const term = ref(query.value)
watch(query, (value) => (term.value = value))

const tags = computed(() => allTags(pages.value))

const hits = computed(() =>
  searchPages(pages.value, query.value, {
    spaceId: spaceParam.value === 'all' ? 'all' : Number(spaceParam.value),
    tag: tagParam.value,
  })
)

const select = 'focus-ring h-11 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

function update(patch: Record<string, string>) {
  const next: Record<string, string> = { ...(route.query as Record<string, string>) }
  for (const [key, value] of Object.entries(patch)) {
    if (!value || value === 'all') delete next[key]
    else next[key] = value
  }
  router.replace({ query: next })
}

function submit() {
  update({ q: term.value.trim() })
}
</script>
