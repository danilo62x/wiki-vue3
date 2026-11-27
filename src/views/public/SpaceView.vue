<template>
  <div v-if="!space" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="folder" :title="t('space.notFoundTitle')" :description="t('space.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white"
        >
          <IconBase name="arrow-right" :size="16" />
          {{ t('space.backHome') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <Breadcrumb :items="[{ label: t('nav.home'), href: '/' }, { label: space.name }]" />

    <img
      :src="wkImage(`capa-${space.slug}`, 1440, 360)"
      alt=""
      loading="lazy"
      class="mt-6 h-40 w-full rounded-2xl object-cover sm:h-48"
    />

    <header class="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
      <span
        class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white"
        :style="{ backgroundColor: space.color }"
      >
        <IconBase :name="space.icon" :size="30" />
      </span>
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="font-bold text-heading text-title-sm">{{ space.name }}</h1>
          <VisibilityPill :visibility="space.visibility" />
        </div>
        <p class="mt-3 max-w-3xl text-muted">{{ space.description }}</p>
        <p class="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <IconBase name="file-text" :size="13" />
            {{ t('spaces.pageCount', { count: spacePages.length }) }}
          </span>
          <span class="inline-flex items-center gap-1">
            <IconBase name="eye" :size="13" />
            {{ t('space.totalViews', { count: spaceViews, formatted: formatNumber(spaceViews, locale) }) }}
          </span>
        </p>
      </div>
    </header>

    <div class="mt-10 grid gap-8 lg:grid-cols-3">
      <!-- Árvore do espaço -->
      <section class="lg:col-span-2">
        <h2 class="text-base font-semibold text-heading">{{ t('space.tree') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('space.treeHint') }}</p>
        <div class="mt-4 rounded-2xl border border-themed surface-card p-4">
          <p v-if="spacePages.length === 0" class="px-2 py-6 text-sm text-muted">{{ t('space.empty') }}</p>
          <PageTree
            v-else
            :pages="spacePages"
            :space-id="space.id"
            :link-to="(page) => `/pagina/${page.slug}`"
            :empty-label="t('space.empty')"
          />
        </div>
      </section>

      <!-- Laterais -->
      <aside class="space-y-8">
        <div>
          <h2 class="text-base font-semibold text-heading">{{ t('space.recent') }}</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="page in recent" :key="page.id">
              <PageCard :page="page" :show-views="false" />
            </li>
          </ul>
        </div>

        <div v-if="popular.length > 0" class="rounded-2xl border border-themed surface-card p-5">
          <h2 class="text-base font-semibold text-heading">{{ t('space.popular') }}</h2>
          <ul class="mt-3 space-y-2">
            <li v-for="page in popular" :key="page.id">
              <RouterLink
                :to="`/pagina/${page.slug}`"
                class="flex items-center justify-between gap-3 py-1.5 text-sm text-body hover:text-brand-600 dark:hover:text-brand-400"
              >
                <span class="truncate">{{ page.title }}</span>
                <span class="shrink-0 text-xs text-muted">{{ formatNumber(page.views, locale) }}</span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageTree from '@/components/wk/PageTree.vue'
import PageCard from '@/components/wk/PageCard.vue'
import VisibilityPill from '@/components/wk/VisibilityPill.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePublicContent } from '@/composables/usePublicContent'
import { popularPages, recentlyUpdated, spaceBySlug } from '@/data/query'
import { wkImage } from '@/data/mock'
import { formatNumber } from '@/lib/format'

const route = useRoute()
const { t, locale } = useI18n()
const { spaces, pages } = usePublicContent()

const slug = computed(() => String(route.params.slug ?? ''))
const space = computed(() => spaceBySlug(spaces.value, slug.value))

usePageTitle(() => space.value?.name ?? t('space.notFoundTitle'))

const spacePages = computed(() => (space.value ? pages.value.filter((p) => p.spaceId === space.value!.id) : []))
const spaceViews = computed(() => spacePages.value.reduce((sum, p) => sum + p.views, 0))
const recent = computed(() => recentlyUpdated(spacePages.value, 4))
const popular = computed(() => popularPages(spacePages.value, 3))
</script>
