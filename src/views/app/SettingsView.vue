<template>
  <PageHeader
    :title="t('settings.title')"
    :subtitle="t('settings.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]"
  />

  <div class="surface-card rounded-2xl border p-5 md:p-6">
    <Tabs v-model="tab" :tabs="tabs">
      <!-- Perfil -->
      <form v-if="tab === 0" class="max-w-lg space-y-4" @submit.prevent="saveProfile">
        <h3 class="font-semibold text-heading">{{ t('settings.profile.title') }}</h3>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
          <input v-model="name" :class="input" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
          <input v-model="email" type="email" :class="input" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.role') }}</label>
          <input :value="auth.user?.role ?? ''" disabled :class="`${input} opacity-60`" />
        </div>
        <button
          type="submit"
          class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('common.save') }}
        </button>
      </form>

      <!-- Organização -->
      <div v-else-if="tab === 1" class="space-y-8">
        <form class="max-w-lg space-y-4" @submit.prevent="saveOrg">
          <h3 class="font-semibold text-heading">{{ t('settings.org.title') }}</h3>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.org.name') }}</label>
            <input v-model="organization" :class="input" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.org.domain') }}</label>
              <input v-model="domain" :class="input" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.org.plan') }}</label>
              <input value="Empresa" disabled :class="`${input} opacity-60`" />
            </div>
          </div>
          <button
            type="submit"
            class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('common.save') }}
          </button>
        </form>

        <div class="max-w-lg">
          <h3 class="font-semibold text-heading">{{ t('settings.org.team') }}</h3>
          <ul class="mt-3 divide-y divide-[color:var(--tx-border)]">
            <li v-for="member in wiki.members" :key="member.id" class="flex items-center gap-3 py-3">
              <Avatar :src="member.avatar" :name="member.name" size="sm" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-heading">{{ member.name }}</p>
                <p class="truncate text-xs text-muted">{{ member.role }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Notificações -->
      <div v-else-if="tab === 2" class="max-w-lg space-y-1">
        <h3 class="mb-4 font-semibold text-heading">{{ t('settings.notifications.title') }}</h3>
        <div
          v-for="key in NOTIF_KEYS"
          :key="key"
          class="flex items-center justify-between border-b border-themed py-4 last:border-0"
        >
          <div class="pr-4">
            <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${key}`) }}</p>
            <p class="text-xs text-muted">{{ t(`settings.notifications.${key}Desc`) }}</p>
          </div>
          <SwitchToggle :model-value="notifs[key]" @update:model-value="setNotif(key, $event)" />
        </div>
      </div>

      <!-- Aparência -->
      <div v-else class="max-w-lg space-y-6">
        <div class="flex items-center justify-between border-b border-themed py-4">
          <div class="pr-4">
            <p class="text-sm font-medium text-heading">{{ t('settings.appearance.dark') }}</p>
            <p class="text-xs text-muted">{{ t('settings.appearance.darkDesc') }}</p>
          </div>
          <SwitchToggle :model-value="ui.darkMode" @update:model-value="onDarkMode" />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.appearance.language') }}</label>
          <select :value="locale" :class="input" @change="onLanguage(($event.target as HTMLSelectElement).value)">
            <option v-for="lang in LANGUAGES" :key="lang.code" :value="lang.code">
              {{ lang.flag }} {{ lang.label }}
            </option>
          </select>
          <p class="mt-1.5 text-xs text-muted">{{ t('settings.appearance.languageHint') }}</p>
        </div>

        <div class="rounded-xl border border-dashed border-themed p-4">
          <p class="text-sm font-medium text-heading">{{ t('settings.reset.title') }}</p>
          <p class="mt-1 text-xs text-muted">{{ t('settings.reset.desc') }}</p>
          <button
            type="button"
            class="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="onReset"
          >
            <IconBase name="refresh-cw" :size="14" />
            {{ t('settings.reset.action') }}
          </button>
        </div>
      </div>
    </Tabs>
  </div>

  <p class="mt-4 inline-flex items-center gap-2 text-xs text-muted">
    <IconBase name="info" :size="14" /> {{ t('auth.demoHint') }}
  </p>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useWikiStore } from '@/stores/wiki'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { LANGUAGES, setLanguage, type LanguageCode } from '@/i18n'

type NotifKey = 'newComment' | 'staleReminder' | 'weeklyDigest'

const NOTIF_KEYS: NotifKey[] = ['newComment', 'staleReminder', 'weeklyDigest']

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const wiki = useWikiStore()

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const organization = ref(auth.user?.organization ?? 'Compêndio')
const domain = ref('ajuda.compendio.com')
const notifs = ref<Record<NotifKey, boolean>>({ newComment: true, staleReminder: true, weeklyDigest: false })

const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body'

const tabs = computed(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.org'), icon: 'layers' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
  { label: t('settings.tabs.appearance'), icon: 'moon' },
])

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value })
  ui.notifySuccess(t('settings.profile.saved'))
}

function saveOrg() {
  auth.updateProfile({ organization: organization.value })
  ui.notifySuccess(t('settings.org.saved'))
}

function setNotif(key: NotifKey, value: boolean) {
  notifs.value = { ...notifs.value, [key]: value }
  ui.notifySuccess(t('settings.saved'))
}

function onDarkMode(value: boolean) {
  ui.setDarkMode(value)
  ui.notifySuccess(t('settings.saved'))
}

function onLanguage(code: string) {
  setLanguage(code as LanguageCode)
  ui.notifySuccess(t('settings.saved'))
}

function onReset() {
  wiki.reset()
  ui.notifySuccess(t('settings.reset.done'))
}
</script>
