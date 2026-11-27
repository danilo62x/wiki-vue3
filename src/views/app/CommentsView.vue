<template>
  <PageHeader
    :title="t('comments.title')"
    :subtitle="t('comments.subtitle', { count: openComments(wiki.comments).length })"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('comments.title') }]"
  />

  <FilterBar v-model:search="search" :search-placeholder="t('comments.searchPlaceholder')">
    <FilterSelect :label="t('common.status')" :value="status" @update:value="status = $event as StatusFilter">
      <option value="all">{{ t('common.all') }}</option>
      <option value="open">{{ t('comments.open') }}</option>
      <option value="resolved">{{ t('comments.resolved') }}</option>
    </FilterSelect>
    <FilterSelect
      :label="t('comments.page')"
      :value="String(pageFilter)"
      @update:value="pageFilter = $event === 'all' ? 'all' : Number($event)"
    >
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="page in commented" :key="page.id" :value="String(page.id)">{{ page.title }}</option>
    </FilterSelect>
  </FilterBar>

  <EmptyState
    v-if="threads.length === 0"
    icon="message-circle"
    :title="t('comments.emptyTitle')"
    :description="t('comments.emptyDesc')"
  />
  <div v-else class="space-y-4">
    <CommentThread
      v-for="thread in threads"
      :key="thread.comment.id"
      :comment="thread.comment"
      :replies="thread.replies"
      :members="wiki.members"
      :page-title="pageById(wiki.pages, thread.comment.pageId)?.title"
      :page-href="
        pageById(wiki.pages, thread.comment.pageId) ? `/app/paginas/${thread.comment.pageId}` : undefined
      "
      @toggle-resolved="onToggleResolved(thread.comment.id, thread.comment.resolved)"
      @reply="(parentId, body) => onReply(thread.comment.pageId, parentId, body)"
      @remove="onRemove"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import CommentThread from '@/components/wk/CommentThread.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { useUiStore } from '@/stores/ui'
import { commentThreads, openComments, pageById } from '@/data/query'
import type { Page } from '@/data/types'

type StatusFilter = 'all' | 'open' | 'resolved'

const { t } = useI18n()
usePageTitle(() => t('comments.title'))

const wiki = useWikiStore()
const ui = useUiStore()

const search = ref('')
const status = ref<StatusFilter>('open')
const pageFilter = ref<'all' | number>('all')

const threads = computed(() => {
  const term = search.value.trim().toLowerCase()
  return commentThreads(wiki.comments).filter((thread) => {
    if (status.value === 'open' && thread.comment.resolved) return false
    if (status.value === 'resolved' && !thread.comment.resolved) return false
    if (pageFilter.value !== 'all' && thread.comment.pageId !== pageFilter.value) return false
    if (!term) return true
    const body = [thread.comment.body, ...thread.replies.map((r) => r.body)].join(' ').toLowerCase()
    const title = pageById(wiki.pages, thread.comment.pageId)?.title.toLowerCase() ?? ''
    return body.includes(term) || title.includes(term)
  })
})

const commented = computed<Page[]>(() => {
  const ids = [...new Set(wiki.comments.map((c) => c.pageId))]
  return ids.map((id) => pageById(wiki.pages, id)).filter((p): p is Page => Boolean(p))
})

function onToggleResolved(id: number, wasResolved: boolean) {
  wiki.toggleResolved(id)
  ui.notifySuccess(t(wasResolved ? 'comments.reopened' : 'comments.resolvedMsg'))
}

function onReply(pageId: number, parentId: number, body: string) {
  wiki.addComment({ pageId, authorId: 1, body, parentId, anchorBlock: null })
  ui.notifySuccess(t('comments.replied'))
}

function onRemove(id: number) {
  wiki.removeComment(id)
  ui.notifySuccess(t('comments.removed'))
}
</script>
