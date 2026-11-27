<template>
  <PageHeader
    :title="existing ? existing.title : t('editor.newTitle')"
    :subtitle="existing ? `/pagina/${existing.slug}` : t('editor.newSubtitle')"
    :crumbs="[
      { label: t('appNav.pages'), href: '/app/paginas', icon: 'file-text' },
      { label: existing ? t('editor.editTitle') : t('editor.newTitle') },
    ]"
  >
    <template #action>
      <div class="flex flex-wrap items-center gap-2">
        <Badge v-if="editor.dirty" color="warning">{{ t('editor.unsaved') }}</Badge>
        <StaleBadge v-if="existing" :page="existing" />
        <PagePill :status="draft.status" />
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="save()"
        >
          <IconBase name="check" :size="16" />
          {{ t('common.save') }}
        </button>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="save('publicada')"
        >
          <IconBase name="rocket" :size="16" />
          {{ t('editor.publish') }}
        </button>
      </div>
    </template>
  </PageHeader>

  <div class="surface-card rounded-2xl border p-5 md:p-6">
    <Tabs v-model="tab" :tabs="tabs">
      <!-- Conteúdo -->
      <div v-if="tab === 0" class="space-y-5">
        <label class="block space-y-1.5">
          <span :class="labelClass">{{ t('editor.fields.title') }}</span>
          <input
            :value="draft.title"
            :class="`${input} text-base font-semibold`"
            :placeholder="t('editor.fields.titlePlaceholder')"
            @input="onTitleInput(($event.target as HTMLInputElement).value)"
          />
        </label>

        <div class="grid gap-5 sm:grid-cols-2">
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.slug') }}</span>
            <input
              :value="draft.slug"
              :class="input"
              placeholder="minha-pagina"
              @input="editor.patch({ slug: slugify(($event.target as HTMLInputElement).value) })"
            />
          </label>
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.summary') }}</span>
            <input
              :value="draft.summary"
              :class="input"
              :placeholder="t('editor.fields.summaryPlaceholder')"
              @input="editor.patch({ summary: ($event.target as HTMLInputElement).value })"
            />
          </label>
        </div>

        <label class="block space-y-1.5">
          <span :class="labelClass">{{ t('editor.fields.excerpt') }}</span>
          <textarea
            :value="draft.excerpt"
            :rows="2"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            :placeholder="t('editor.fields.excerptPlaceholder')"
            @input="editor.patch({ excerpt: ($event.target as HTMLTextAreaElement).value })"
          />
        </label>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p :class="labelClass">{{ t('editor.fields.body') }}</p>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
              @click="preview = !preview"
            >
              <IconBase :name="preview ? 'edit' : 'eye'" :size="13" />
              {{ t(preview ? 'editor.backToEdit' : 'editor.preview') }}
            </button>
          </div>
          <p class="mt-1 text-xs text-muted">
            {{
              t('editor.bodyHint', {
                blocks: draft.blocks.length,
                headings: toc.length,
                minutes: readingMinutes(draft),
              })
            }}
          </p>
          <div class="mt-3">
            <div v-if="preview" class="rounded-xl border border-themed p-5">
              <PageBody :blocks="draft.blocks" :anchors="false" />
            </div>
            <BlockEditor
              v-else
              :blocks="draft.blocks"
              @change="editor.setBlock"
              @add="editor.addBlock"
              @remove="editor.removeBlock"
              @move="editor.moveBlock"
            />
          </div>
        </div>
      </div>

      <!-- Publicação -->
      <div v-else-if="tab === 1" class="max-w-xl space-y-5">
        <div class="grid gap-5 sm:grid-cols-2">
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.space') }}</span>
            <select
              :value="draft.spaceId"
              :class="input"
              @change="editor.patch({ spaceId: Number(($event.target as HTMLSelectElement).value), parentId: null })"
            >
              <option v-for="space in wiki.spaces" :key="space.id" :value="space.id">{{ space.name }}</option>
            </select>
          </label>
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.parent') }}</span>
            <select
              :value="draft.parentId ?? ''"
              :class="input"
              @change="
                editor.patch({
                  parentId: ($event.target as HTMLSelectElement).value
                    ? Number(($event.target as HTMLSelectElement).value)
                    : null,
                })
              "
            >
              <option value="">{{ t('editor.fields.noParent') }}</option>
              <option v-for="p in parents" :key="p.id" :value="p.id">{{ p.title }}</option>
            </select>
          </label>
        </div>

        <div class="space-y-1.5">
          <span :class="labelClass">{{ t('editor.fields.tags') }}</span>
          <div class="flex gap-2">
            <input
              v-model="tagInput"
              :class="input"
              :placeholder="t('editor.fields.tagsPlaceholder')"
              @keydown.enter.prevent="addTag"
            />
            <button
              type="button"
              class="h-10 shrink-0 rounded-lg border border-themed px-4 text-sm font-medium text-body"
              @click="addTag"
            >
              {{ t('common.add') }}
            </button>
          </div>
          <div class="flex flex-wrap gap-2 pt-2">
            <button
              v-for="tag in draft.tags"
              :key="tag"
              type="button"
              @click="editor.patch({ tags: draft.tags.filter((x) => x !== tag) })"
            >
              <Badge color="gray" icon="x">{{ tag }}</Badge>
            </button>
          </div>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.status') }}</span>
            <select
              :value="draft.status"
              :class="input"
              @change="editor.patch({ status: ($event.target as HTMLSelectElement).value as PageStatus })"
            >
              <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`pageStatuses.${s}`) }}</option>
            </select>
          </label>
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.owner') }}</span>
            <select
              :value="draft.authorId"
              :class="input"
              @change="editor.patch({ authorId: Number(($event.target as HTMLSelectElement).value) })"
            >
              <option v-for="m in wiki.members" :key="m.id" :value="m.id">{{ m.name }}</option>
            </select>
          </label>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.reviewEvery') }}</span>
            <select
              :value="draft.reviewEveryDays"
              :class="input"
              @change="editor.patch({ reviewEveryDays: Number(($event.target as HTMLSelectElement).value) })"
            >
              <option v-for="days in REVIEW_PERIODS" :key="days" :value="days">
                {{ t('editor.fields.everyDays', { count: days }) }}
              </option>
            </select>
          </label>
          <label class="block space-y-1.5">
            <span :class="labelClass">{{ t('editor.fields.lastReviewed') }}</span>
            <input
              type="date"
              :value="draft.lastReviewedAt.slice(0, 10)"
              :class="input"
              @change="
                editor.patch({ lastReviewedAt: new Date(($event.target as HTMLInputElement).value).toISOString() })
              "
            />
          </label>
        </div>

        <div v-if="existing" class="rounded-xl border border-themed p-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-sm font-medium text-heading">{{ t('editor.reviewBox') }}</p>
              <p class="mt-1 text-xs text-muted">
                {{
                  t('editor.reviewNext', {
                    days: daysUntilReview(existing),
                    date: formatDate(existing.lastReviewedAt, locale),
                  })
                }}
              </p>
            </div>
            <button
              type="button"
              class="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="onMarkReviewed"
            >
              <IconBase name="check-circle" :size="15" />
              {{ t('reviews.markReviewed') }}
            </button>
          </div>
        </div>

        <button
          v-if="existing"
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-error-200 px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/30 dark:hover:bg-error-500/10"
          @click="onRemove"
        >
          <IconBase name="trash" :size="15" />
          {{ t('pagesAdmin.remove') }}
        </button>
      </div>

      <!-- Histórico -->
      <template v-else>
        <VersionHistory
          v-if="existing"
          :revisions="history"
          :current="existing.blocks"
          :members="wiki.members"
          @restore="onRestore"
        />
        <p v-else class="text-sm text-muted">{{ t('history.newPage') }}</p>
      </template>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import BlockEditor from '@/components/wk/BlockEditor.vue'
import PageBody from '@/components/wk/PageBody.vue'
import VersionHistory from '@/components/wk/VersionHistory.vue'
import PagePill from '@/components/wk/PagePill.vue'
import StaleBadge from '@/components/wk/StaleBadge.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { useEditorStore } from '@/stores/editor'
import { useUiStore } from '@/stores/ui'
import {
  daysUntilReview,
  pageById,
  possibleParents,
  readingMinutes,
  revisionsOfPage,
  slugify,
  tocFromBlocks,
} from '@/data/query'
import { formatDate } from '@/lib/format'
import type { PageStatus } from '@/data/types'

const STATUSES: PageStatus[] = ['rascunho', 'publicada', 'revisar']
const REVIEW_PERIODS = [30, 60, 90, 120, 180, 365]

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

const wiki = useWikiStore()
const editor = useEditorStore()
const ui = useUiStore()

const tab = ref(0)
const tagInput = ref('')
const preview = ref(false)

const routeId = computed(() => String(route.params.id ?? 'nova'))
const existing = computed(() => (routeId.value !== 'nova' ? pageById(wiki.pages, Number(routeId.value)) : undefined))

usePageTitle(() => existing.value?.title ?? t('editor.newTitle'))

const draft = computed(() => editor.draft)

const input = 'focus-ring h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const labelClass = 'block text-sm font-medium text-heading'

const parents = computed(() =>
  possibleParents(wiki.pages, { id: existing.value?.id ?? null, spaceId: draft.value.spaceId })
)
const history = computed(() => (existing.value ? revisionsOfPage(wiki.revisions, existing.value.id) : []))
const toc = computed(() => tocFromBlocks(draft.value.blocks))

const tabs = computed(() => [
  { label: t('editor.tabs.content'), icon: 'file-text' },
  { label: t('editor.tabs.publish'), icon: 'settings' },
  { label: t('editor.tabs.history'), icon: 'clock' },
])

// Carrega uma vez por página aberta.
watch(
  routeId,
  () => {
    if (existing.value) editor.loadFrom(existing.value)
    else editor.startNew(wiki.spaces[0]?.id)
  },
  { immediate: true }
)

function onTitleInput(value: string) {
  editor.patch({ title: value, slug: draft.value.slug || slugify(value) })
}

function save(status?: PageStatus) {
  const slug = draft.value.slug || slugify(draft.value.title) || `pagina-${Date.now()}`
  const nextStatus = status ?? draft.value.status
  const payload = {
    title: draft.value.title || t('editor.untitled'),
    slug,
    spaceId: draft.value.spaceId,
    parentId: draft.value.parentId,
    blocks: draft.value.blocks,
    excerpt: draft.value.excerpt,
    tags: draft.value.tags,
    status: nextStatus,
    authorId: draft.value.authorId,
    reviewEveryDays: draft.value.reviewEveryDays,
    lastReviewedAt: draft.value.lastReviewedAt,
  }

  if (existing.value) {
    wiki.updatePage(existing.value.id, payload, draft.value.summary || t('editor.defaultSummary'))
    editor.patch({ status: nextStatus, summary: '' })
    ui.notifySuccess(t('editor.saved'))
  } else {
    const created = wiki.addPage(payload)
    ui.notifySuccess(t('editor.created'))
    router.replace(`/app/paginas/${created.id}`)
  }
  editor.markClean()
}

function addTag() {
  const value = tagInput.value.trim()
  if (!value || draft.value.tags.includes(value)) return
  editor.patch({ tags: [...draft.value.tags, value] })
  tagInput.value = ''
}

function onMarkReviewed() {
  if (!existing.value) return
  wiki.markReviewed(existing.value.id)
  editor.patch({ lastReviewedAt: new Date().toISOString() })
  ui.notifySuccess(t('reviews.marked'))
}

function onRemove() {
  if (!existing.value) return
  wiki.removePage(existing.value.id)
  ui.notifySuccess(t('pagesAdmin.removed'))
  router.push('/app/paginas')
}

function onRestore(revisionId: number) {
  const id = existing.value?.id
  if (id === undefined) return
  wiki.restoreRevision(revisionId)
  const restored = wiki.pages.find((p) => p.id === id)
  if (restored) editor.loadFrom(restored)
  ui.notifySuccess(t('history.restored'))
}
</script>
