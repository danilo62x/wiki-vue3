<template>
  <div class="rounded-2xl border border-themed surface-card p-5">
    <div class="flex flex-wrap items-center gap-2">
      <Avatar :src="author?.avatar" :name="author?.name" size="sm" />
      <div class="min-w-0">
        <p class="text-sm font-semibold text-heading">{{ author?.name ?? '—' }}</p>
        <p class="text-xs text-muted">{{ formatDateTime(comment.at, locale) }}</p>
      </div>
      <div class="ml-auto flex flex-wrap items-center gap-2">
        <Badge v-if="comment.anchorBlock !== null" color="gray" icon="link">
          {{ t('comments.anchor', { index: comment.anchorBlock + 1 }) }}
        </Badge>
        <Badge :color="comment.resolved ? 'success' : 'warning'" dot>
          {{ t(comment.resolved ? 'comments.resolved' : 'comments.open') }}
        </Badge>
      </div>
    </div>

    <p v-if="pageTitle" class="mt-3 text-xs text-muted">
      {{ t('comments.onPage') }}
      <RouterLink v-if="pageHref" :to="pageHref" class="font-medium text-brand-600 dark:text-brand-400">
        {{ pageTitle }}
      </RouterLink>
      <span v-else class="font-medium text-body">{{ pageTitle }}</span>
    </p>

    <p class="mt-3 text-sm leading-relaxed text-body">{{ comment.body }}</p>

    <ul v-if="replies.length > 0" class="mt-4 space-y-3 border-l-2 border-themed pl-4">
      <li v-for="reply in replies" :key="reply.id">
        <div class="flex items-center gap-2">
          <Avatar :src="memberById(members, reply.authorId)?.avatar" :name="memberById(members, reply.authorId)?.name" size="xs" />
          <span class="text-sm font-medium text-heading">{{ memberById(members, reply.authorId)?.name ?? '—' }}</span>
          <span class="text-xs text-muted">{{ formatDateTime(reply.at, locale) }}</span>
        </div>
        <p class="mt-1.5 text-sm text-body">{{ reply.body }}</p>
      </li>
    </ul>

    <div v-if="replying" class="mt-4 space-y-2">
      <textarea
        v-model="body"
        :rows="3"
        autofocus
        :placeholder="t('comments.replyPlaceholder')"
        class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
      />
      <div class="flex gap-2">
        <button
          type="button"
          class="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="send"
        >
          <IconBase name="check" :size="15" />
          {{ t('comments.send') }}
        </button>
        <button
          type="button"
          class="inline-flex h-9 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body"
          @click="replying = false"
        >
          {{ t('common.cancel') }}
        </button>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-themed pt-4">
      <button
        type="button"
        class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="replying = !replying"
      >
        <IconBase name="message-circle" :size="13" />
        {{ t('comments.reply') }}
      </button>
      <button
        type="button"
        class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('toggle-resolved', comment.id)"
      >
        <IconBase :name="comment.resolved ? 'refresh-cw' : 'check-circle'" :size="13" />
        {{ t(comment.resolved ? 'comments.reopen' : 'comments.resolve') }}
      </button>
      <button
        type="button"
        class="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted transition hover:text-error-500"
        @click="emit('remove', comment.id)"
      >
        <IconBase name="trash" :size="13" />
        {{ t('common.remove') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { memberById } from '@/data/query'
import { formatDateTime } from '@/lib/format'
import type { Comment, Member } from '@/data/types'

/** Um comentário de primeiro nível com as respostas e as ações do time. */
const props = defineProps<{
  comment: Comment
  replies: Comment[]
  members: Member[]
  /** Título da página comentada, mostrado quando a lista mistura páginas. */
  pageTitle?: string
  pageHref?: string
}>()

const emit = defineEmits<{
  'toggle-resolved': [id: number]
  reply: [parentId: number, body: string]
  remove: [id: number]
}>()

const { t, locale } = useI18n()

const replying = ref(false)
const body = ref('')

const author = computed(() => memberById(props.members, props.comment.authorId))

function send() {
  const value = body.value.trim()
  if (!value) return
  emit('reply', props.comment.id, value)
  body.value = ''
  replying.value = false
}
</script>
