<template>
  <!-- Busca em destaque -->
  <section class="relative overflow-hidden border-b border-themed">
    <div class="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-brand-500/10 blur-3xl" />
    <div class="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:py-24">
      <span
        class="inline-flex items-center gap-2 rounded-full border border-themed px-3 py-1 text-xs font-medium text-muted"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-success-500" />
        {{ t('home.hero.badge', { count: pages.length }) }}
      </span>
      <h1 class="mt-5 font-bold text-heading text-title-sm sm:text-title-md">{{ t('home.hero.title') }}</h1>
      <p class="mx-auto mt-4 max-w-xl text-base text-muted sm:text-lg">{{ t('home.hero.subtitle') }}</p>

      <form class="mx-auto mt-8 flex max-w-xl gap-2" @submit.prevent="submit">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">
            <IconBase name="search" :size="18" />
          </span>
          <input
            v-model="term"
            :placeholder="t('home.hero.searchPlaceholder')"
            class="focus-ring h-12 w-full rounded-xl border border-themed surface-card pr-4 pl-11 text-sm text-body"
          />
        </div>
        <button
          type="submit"
          class="h-12 shrink-0 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('common.search') }}
        </button>
      </form>

      <div v-if="tags.length > 0" class="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span class="text-xs text-muted">{{ t('home.hero.popularTags') }}</span>
        <RouterLink
          v-for="tag in tags"
          :key="tag"
          :to="`/busca?tag=${encodeURIComponent(tag)}`"
          class="rounded-full border border-themed px-3 py-1 text-xs text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          {{ tag }}
        </RouterLink>
      </div>
    </div>
  </section>

  <!-- Espaços -->
  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="max-w-2xl">
      <p class="text-sm font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.spaces.eyebrow') }}</p>
      <h2 class="mt-2 font-bold text-heading text-title-sm">{{ t('home.spaces.title') }}</h2>
      <p class="mt-3 text-muted">{{ t('home.spaces.subtitle') }}</p>
    </div>
    <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <SpaceCard
        v-for="space in spaces"
        :key="space.id"
        :space="space"
        :pages="pages.filter((p) => p.spaceId === space.id).length"
      />
    </div>
  </section>

  <!-- Mais lidas -->
  <section class="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.popular.eyebrow') }}</p>
          <h2 class="mt-2 font-bold text-heading text-title-sm">{{ t('home.popular.title') }}</h2>
        </div>
        <RouterLink to="/busca" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
          {{ t('home.popular.all') }}
          <IconBase name="arrow-right" :size="16" />
        </RouterLink>
      </div>
      <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <PageCard v-for="page in popular" :key="page.id" :page="page" :space="spaceById(spaces, page.spaceId)" />
      </div>
    </div>
  </section>

  <!-- Novidades -->
  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="grid gap-10 lg:grid-cols-3">
      <div>
        <p class="text-sm font-semibold tracking-wider text-brand-500 uppercase">{{ t('home.latest.eyebrow') }}</p>
        <h2 class="mt-2 font-bold text-heading text-title-sm">{{ t('home.latest.title') }}</h2>
        <p class="mt-3 text-sm text-muted">{{ t('home.latest.subtitle') }}</p>
        <RouterLink
          to="/contato"
          class="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="mail" :size="16" />
          {{ t('nav.requestArticle') }}
        </RouterLink>
      </div>

      <ul class="divide-y divide-[color:var(--tx-border)] lg:col-span-2">
        <li v-for="page in latest" :key="page.id" class="py-4 first:pt-0">
          <RouterLink :to="`/pagina/${page.slug}`" class="group flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-heading group-hover:text-brand-600 dark:group-hover:text-brand-400">
                {{ page.title }}
              </p>
              <p class="mt-1 line-clamp-2 text-sm text-muted">{{ page.excerpt }}</p>
              <p class="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span
                  v-if="spaceById(spaces, page.spaceId)"
                  class="inline-flex items-center gap-1 font-medium"
                  :style="{ color: spaceById(spaces, page.spaceId)!.color }"
                >
                  <IconBase :name="spaceById(spaces, page.spaceId)!.icon" :size="12" />
                  {{ spaceById(spaces, page.spaceId)!.name }}
                </span>
                <span>{{ t('home.latest.updatedAt', { date: formatDate(page.updatedAt, locale) }) }}</span>
                <span class="inline-flex items-center gap-1">
                  <IconBase name="eye" :size="12" />
                  {{ formatNumber(page.views, locale) }}
                </span>
              </p>
            </div>
            <IconBase name="arrow-right" :size="16" class-name="mt-1 shrink-0 text-muted" />
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>

  <!-- Chamada final -->
  <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
    <div class="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center sm:px-12">
      <h2 class="mx-auto max-w-2xl font-bold text-white text-title-sm">{{ t('home.cta.title') }}</h2>
      <p class="mx-auto mt-3 max-w-xl text-brand-100">{{ t('home.cta.subtitle') }}</p>
      <RouterLink
        to="/contato"
        class="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-25"
      >
        {{ t('home.cta.button') }}
        <IconBase name="arrow-right" :size="18" />
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import SpaceCard from '@/components/wk/SpaceCard.vue'
import PageCard from '@/components/wk/PageCard.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePublicContent } from '@/composables/usePublicContent'
import { allTags, popularPages, recentlyUpdated, spaceById } from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle()

const router = useRouter()
const { spaces, pages } = usePublicContent()

const term = ref('')

const popular = computed(() => popularPages(pages.value, 6))
const latest = computed(() => recentlyUpdated(pages.value, 4))
const tags = computed(() => allTags(pages.value).slice(0, 10))

function submit() {
  router.push(`/busca?q=${encodeURIComponent(term.value.trim())}`)
}
</script>
