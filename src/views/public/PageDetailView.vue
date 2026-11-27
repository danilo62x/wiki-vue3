<template>
  <div v-if="!page" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="file-text" :title="t('pageDetail.notFoundTitle')" :description="t('pageDetail.notFoundDesc')">
      <template #action>
        <RouterLink
          to="/busca"
          class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white"
        >
          <IconBase name="search" :size="16" />
          {{ t('pageDetail.backToSearch') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <Breadcrumb :items="crumbs" />

    <div class="mt-6 grid gap-10 lg:grid-cols-4">
      <article class="min-w-0 lg:col-span-3">
        <header>
          <h1 class="font-bold text-heading text-title-sm sm:text-title-md">{{ page.title }}</h1>
          <p class="mt-3 text-lg text-muted">{{ page.excerpt }}</p>

          <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted">
            <span v-if="author" class="inline-flex items-center gap-2">
              <Avatar :src="author.avatar" :name="author.name" size="xs" />
              <span class="text-body">{{ author.name }}</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="refresh-cw" :size="14" />
              {{ t('pageDetail.updatedAt', { date: formatDate(page.updatedAt, locale) }) }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="clock" :size="14" />
              {{ t('common.readingMinutes', { count: readingMinutes(page) }) }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <IconBase name="eye" :size="14" />
              {{ formatNumber(page.views, locale) }}
            </span>
            <StaleBadge :page="page" />
          </div>

          <div v-if="page.tags.length > 0" class="mt-4 flex flex-wrap gap-2">
            <RouterLink v-for="tag in page.tags" :key="tag" :to="`/busca?tag=${encodeURIComponent(tag)}`">
              <Badge color="gray" icon="tag">{{ tag }}</Badge>
            </RouterLink>
          </div>
        </header>

        <!-- Sumário no topo, só no celular -->
        <div v-if="toc.length > 0" class="mt-8 rounded-2xl border border-themed surface-card p-5 lg:hidden">
          <TableOfContents :items="toc" />
        </div>

        <div class="mt-8">
          <PageBody :blocks="page.blocks" />
        </div>

        <section v-if="children.length > 0" class="mt-12">
          <h2 class="text-base font-semibold text-heading">{{ t('pageDetail.children') }}</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <PageCard v-for="child in children" :key="child.id" :page="child" :show-views="false" />
          </div>
        </section>

        <div class="mt-12">
          <HelpfulVote :page="page" />
        </div>

        <section v-if="related.length > 0" class="mt-12">
          <h2 class="text-base font-semibold text-heading">{{ t('pageDetail.related') }}</h2>
          <div class="mt-4 grid gap-5 sm:grid-cols-3">
            <PageCard
              v-for="item in related"
              :key="item.id"
              :page="item"
              :space="spaceById(spaces, item.spaceId)"
              :show-views="false"
            />
          </div>
        </section>
      </article>

      <!-- Sumário lateral -->
      <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-6">
          <TableOfContents :items="toc" />
          <div v-if="space" class="rounded-2xl border border-themed surface-card p-4">
            <p class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('pageDetail.inSpace') }}</p>
            <RouterLink
              :to="`/espaco/${space.slug}`"
              class="mt-2 flex items-center gap-2 text-sm font-medium text-heading hover:text-brand-600 dark:hover:text-brand-400"
            >
              <span
                class="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                :style="{ backgroundColor: space.color }"
              >
                <IconBase :name="space.icon" :size="14" />
              </span>
              {{ space.name }}
            </RouterLink>
          </div>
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
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Breadcrumb, { type Crumb } from '@/components/ui/Breadcrumb.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageBody from '@/components/wk/PageBody.vue'
import PageCard from '@/components/wk/PageCard.vue'
import TableOfContents from '@/components/wk/TableOfContents.vue'
import HelpfulVote from '@/components/wk/HelpfulVote.vue'
import StaleBadge from '@/components/wk/StaleBadge.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePublicContent } from '@/composables/usePublicContent'
import { useWikiStore } from '@/stores/wiki'
import {
  childrenOf,
  memberById,
  pageById,
  pageBySlug,
  readingMinutes,
  relatedPages,
  spaceById,
  tocFromBlocks,
} from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'

const route = useRoute()
const { t, locale } = useI18n()
const { spaces, pages } = usePublicContent()
const wiki = useWikiStore()

const slug = computed(() => String(route.params.slug ?? ''))
const page = computed(() => pageBySlug(pages.value, slug.value))

usePageTitle(() => page.value?.title ?? t('pageDetail.notFoundTitle'))

const toc = computed(() => (page.value ? tocFromBlocks(page.value.blocks) : []))
const space = computed(() => (page.value ? spaceById(spaces.value, page.value.spaceId) : undefined))
const parent = computed(() =>
  page.value && page.value.parentId !== null ? pageById(pages.value, page.value.parentId) : undefined
)
const author = computed(() => (page.value ? memberById(wiki.members, page.value.authorId) : undefined))
const children = computed(() => (page.value ? childrenOf(pages.value, page.value.id) : []))
const related = computed(() => (page.value ? relatedPages(pages.value, page.value, 3) : []))

const crumbs = computed<Crumb[]>(() => [
  { label: t('nav.home'), href: '/' },
  ...(space.value ? [{ label: space.value.name, href: `/espaco/${space.value.slug}` }] : []),
  ...(parent.value ? [{ label: parent.value.title, href: `/pagina/${parent.value.slug}` }] : []),
  { label: page.value?.title ?? '' },
])
</script>
