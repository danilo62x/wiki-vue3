<template>
  <PageHeader
    :title="t('spaces.title')"
    :subtitle="t('spaces.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('spaces.title') }]"
  >
    <template #action>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="openNew"
      >
        <IconBase name="plus" :size="16" />
        {{ t('spaces.new') }}
      </button>
    </template>
  </PageHeader>

  <EmptyState
    v-if="wiki.spaces.length === 0"
    icon="folder"
    :title="t('spaces.emptyTitle')"
    :description="t('spaces.emptyDesc')"
  />
  <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    <div
      v-for="space in wiki.spaces"
      :key="space.id"
      class="flex flex-col rounded-2xl border border-themed surface-card p-5"
    >
      <div class="flex items-start justify-between gap-3">
        <span
          class="flex h-12 w-12 items-center justify-center rounded-xl text-white"
          :style="{ backgroundColor: space.color }"
        >
          <IconBase :name="space.icon" :size="22" />
        </span>
        <VisibilityPill :visibility="space.visibility" />
      </div>
      <h3 class="mt-4 text-lg font-semibold text-heading">{{ space.name }}</h3>
      <p class="mt-1 text-xs text-muted">/espaco/{{ space.slug }}</p>
      <p class="mt-3 line-clamp-3 flex-1 text-sm text-muted">{{ space.description }}</p>

      <dl class="mt-4 grid grid-cols-3 gap-2 text-center">
        <div class="rounded-lg border border-themed py-2">
          <dt class="text-[11px] tracking-wider text-muted uppercase">{{ t('spaces.pages') }}</dt>
          <dd class="text-sm font-semibold text-heading">{{ pagesOf(space.id).length }}</dd>
        </div>
        <div class="rounded-lg border border-themed py-2">
          <dt class="text-[11px] tracking-wider text-muted uppercase">{{ t('spaces.views') }}</dt>
          <dd class="text-sm font-semibold text-heading">
            {{ formatNumber(pagesOf(space.id).reduce((sum, p) => sum + p.views, 0), locale) }}
          </dd>
        </div>
        <div class="rounded-lg border border-themed py-2">
          <dt class="text-[11px] tracking-wider text-muted uppercase">{{ t('spaces.stale') }}</dt>
          <dd
            :class="`text-sm font-semibold ${staleCount(pagesOf(space.id)) > 0 ? 'text-error-500' : 'text-heading'}`"
          >
            {{ staleCount(pagesOf(space.id)) }}
          </dd>
        </div>
      </dl>

      <div class="mt-4 flex items-center gap-2 border-t border-themed pt-4">
        <button
          type="button"
          class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="openEdit(space)"
        >
          <IconBase name="edit" :size="13" />
          {{ t('common.edit') }}
        </button>
        <RouterLink
          :to="`/espaco/${space.slug}`"
          class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="eye" :size="13" />
          {{ t('spaces.view') }}
        </RouterLink>
        <button
          type="button"
          class="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted transition hover:text-error-500"
          @click="onRemove(space.id)"
        >
          <IconBase name="trash" :size="13" />
          {{ t('common.remove') }}
        </button>
      </div>
    </div>
  </div>

  <ModalBase
    :open="open"
    :title="editing ? t('spaces.editTitle') : t('spaces.newTitle')"
    :subtitle="t('spaces.formHint')"
    size="lg"
    @close="open = false"
  >
    <div class="space-y-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label :class="labelClass">{{ t('spaces.form.name') }}</label>
          <input
            :value="form.name"
            :class="input"
            @input="onNameInput(($event.target as HTMLInputElement).value)"
          />
        </div>
        <div>
          <label :class="labelClass">{{ t('spaces.form.slug') }}</label>
          <input
            :value="form.slug"
            :class="input"
            @input="form.slug = slugify(($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <div>
        <label :class="labelClass">{{ t('spaces.form.description') }}</label>
        <textarea
          v-model="form.description"
          :rows="3"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
        />
      </div>

      <div>
        <label :class="labelClass">{{ t('spaces.form.icon') }}</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="icon in ICONS"
            :key="icon"
            type="button"
            :class="`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
              form.icon === icon ? 'border-brand-500 text-brand-500' : 'border-themed text-muted hover:text-body'
            }`"
            @click="form.icon = icon"
          >
            <IconBase :name="icon" :size="18" />
          </button>
        </div>
      </div>

      <div>
        <label :class="labelClass">{{ t('spaces.form.color') }}</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="color in COLORS"
            :key="color"
            type="button"
            :aria-label="color"
            :class="`h-9 w-9 rounded-lg border-2 transition ${
              form.color === color ? 'border-heading' : 'border-transparent'
            }`"
            :style="{ backgroundColor: color }"
            @click="form.color = color"
          />
        </div>
      </div>

      <div>
        <label :class="labelClass">{{ t('spaces.form.visibility') }}</label>
        <select v-model="form.visibility" :class="input">
          <option value="publico">{{ t('visibility.publico') }}</option>
          <option value="interno">{{ t('visibility.interno') }}</option>
        </select>
        <p class="mt-1.5 text-xs text-muted">{{ t('spaces.form.visibilityHint') }}</p>
      </div>
    </div>

    <template #footer>
      <button
        type="button"
        class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
        @click="open = false"
      >
        {{ t('common.cancel') }}
      </button>
      <button
        type="button"
        class="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="submit"
      >
        {{ t('common.save') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import VisibilityPill from '@/components/wk/VisibilityPill.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { useWikiStore } from '@/stores/wiki'
import { useUiStore } from '@/stores/ui'
import { slugify, staleCount } from '@/data/query'
import { formatNumber } from '@/lib/format'
import type { Page, Space, SpaceVisibility } from '@/data/types'

const ICONS = ['package', 'help', 'layers', 'users', 'folder', 'shield', 'rocket', 'store', 'globe', 'zap']
const COLORS = ['#465fff', '#12b76a', '#f79009', '#f04438', '#0ba5ec', '#7592ff', '#9333ea', '#0f766e']

interface FormState {
  name: string
  slug: string
  description: string
  icon: string
  color: string
  visibility: SpaceVisibility
}

const EMPTY = (): FormState => ({
  name: '',
  slug: '',
  description: '',
  icon: 'folder',
  color: '#465fff',
  visibility: 'interno',
})

const { t, locale } = useI18n()
usePageTitle(() => t('spaces.title'))

const wiki = useWikiStore()
const ui = useUiStore()

const open = ref(false)
const editing = ref<Space | null>(null)
const form = ref<FormState>(EMPTY())

const input = 'focus-ring h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const labelClass = 'mb-1.5 block text-sm font-medium text-heading'

function pagesOf(spaceId: number): Page[] {
  return wiki.pages.filter((p) => p.spaceId === spaceId)
}

function openNew() {
  editing.value = null
  form.value = EMPTY()
  open.value = true
}

function openEdit(space: Space) {
  editing.value = space
  form.value = {
    name: space.name,
    slug: space.slug,
    description: space.description,
    icon: space.icon,
    color: space.color,
    visibility: space.visibility,
  }
  open.value = true
}

function onNameInput(value: string) {
  form.value = { ...form.value, name: value, slug: form.value.slug || slugify(value) }
}

function submit() {
  const payload = { ...form.value, slug: form.value.slug || slugify(form.value.name) }
  if (editing.value) {
    wiki.updateSpace(editing.value.id, payload)
    ui.notifySuccess(t('spaces.updated'))
  } else {
    wiki.addSpace(payload)
    ui.notifySuccess(t('spaces.created'))
  }
  open.value = false
}

function onRemove(id: number) {
  wiki.removeSpace(id)
  ui.notifySuccess(t('spaces.removed'))
}
</script>
