import { computed, type ComputedRef } from 'vue'
import { useWikiStore } from '@/stores/wiki'
import { useAuthStore } from '@/stores/auth'
import type { Page, Space } from '@/data/types'

interface PublicContent {
  spaces: ComputedRef<Space[]>
  pages: ComputedRef<Page[]>
  /** True quando o visitante está autenticado e enxerga os espaços internos. */
  seesInternal: ComputedRef<boolean>
}

/**
 * Conteúdo visível na central de ajuda: espaços internos só aparecem para
 * quem está autenticado, e rascunhos nunca aparecem no site público.
 */
export function usePublicContent(): PublicContent {
  const wiki = useWikiStore()
  const auth = useAuthStore()

  const seesInternal = computed(() => auth.user !== null)

  const spaces = computed(() =>
    seesInternal.value ? wiki.spaces : wiki.spaces.filter((s) => s.visibility === 'publico')
  )

  const pages = computed(() => {
    const ids = spaces.value.map((s) => s.id)
    return wiki.pages.filter((p) => ids.includes(p.spaceId) && p.status !== 'rascunho')
  })

  return { spaces, pages, seesInternal }
}
