import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Central de ajuda (navbar + rodapé)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/espaco/:slug',
      name: 'space',
      component: () => import('@/views/public/SpaceView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/pagina/:slug',
      name: 'page-detail',
      component: () => import('@/views/public/PageDetailView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/busca',
      name: 'search',
      component: () => import('@/views/public/SearchView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Área editorial (guardada, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/paginas',
      name: 'pages',
      component: () => import('@/views/app/PagesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/paginas/:id',
      name: 'page-editor',
      component: () => import('@/views/app/PageEditorView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/espacos',
      name: 'spaces',
      component: () => import('@/views/app/SpacesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/comentarios',
      name: 'comments',
      component: () => import('@/views/app/CommentsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/revisoes',
      name: 'reviews',
      component: () => import('@/views/app/ReviewsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
