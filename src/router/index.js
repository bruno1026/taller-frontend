// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import TallerView from '../views/TallerView.vue'
import LoginView from '../views/LoginView.vue'
import SeleccionTallerView from '../views/SeleccionTallerView.vue'
import ProfileView from '../views/ProfileView.vue'
import HistorialView from '../views/HistorialView.vue'
import ArchivosView from '../views/ArchivosView.vue'
import UsersAdminView from '../views/UsersAdminView.vue'
import RecuperarPasswordView from '../views/RecuperarPasswordView.vue'
import ResetPasswordView from '../views/ResetPasswordView.vue'
import ContactoView from '../views/ContactoView.vue'
import TelegramView from '../views/TelegramView.vue'

const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload))
    return decoded
  } catch (e) {
    return null
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      showNavbar: false,
      showFooter: false,
      requiresAuth: false,
      title: 'Taller Mecánico Renault en CDMX | Reparación de Autos, Afinación y Transmisiones',
      description: 'Taller mecánico especializado en reparación de autos Renault en CDMX (Gustavo A. Madero). Afinación mayor y menor, frenos, transmisiones, escaneo de motor, kit de distribución y suspensión con garantía escrita.',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: {
        showNavbar: false,
        showFooter: false,
        title: 'Acceso Personal | Servicio Mecánico Renault',
        robots: 'noindex, nofollow'
        }
    },
    {
      path: '/contacto',
      name: 'contacto',
      component: ContactoView,
      meta: {
        showNavbar: false,
        showFooter: false,
        requiresAuth: false,
        title: 'Cotizar Reparación de Auto Renault en CDMX | Contacto Taller Mecánico',
        description: 'Cotiza gratis la afinación, frenos, transmisión, kit de distribución o escaneo para tu Renault en CDMX. Atención directa por WhatsApp y teléfono en Gustavo A. Madero.',
        robots: 'index, follow'
      }
    },
    {
      path: '/seleccion-taller',
      name: 'seleccion-taller',
      component: SeleccionTallerView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true
        }
    },
    {
      path: '/taller/:taller',
      name: 'taller',
      component: TallerView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true
        }

    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true
        }
    },
      {
      path: '/historial',
      name: 'historial',
      component: HistorialView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true,
        roles: ['superadmin', 'admin', 'tecnico', 'empleado']
      }
    },
    {
      path: '/archivos',
      name: 'archivos',
      component: ArchivosView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true,
        roles: ['superadmin', 'admin']
      }
    },
    {
      path: '/usuarios',
      name: 'usuarios',
      component: UsersAdminView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true,
        roles: ['superadmin']
      }
    },
    {
      path: '/telegram',
      name: 'telegram',
      component: TelegramView,
      meta: {
        showNavbar: true,
        showFooter: true,
        requiresAuth: true,
        roles: ['superadmin']
      }
    },
      {
        path: '/recuperar-password',
        name: 'recuperar-password',
        component: RecuperarPasswordView,
        meta: {
          showNavbar: false,
          showFooter: false,
          requiresAuth: false
        }
      },
      {
        path: '/reset-password/:token',
        name: 'reset-password',
        component: ResetPasswordView,
        meta: {
          showNavbar: false,
          showFooter: false,
          requiresAuth: false
        }
      },
  ],
})

// 🔒 Guard de autenticación
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('authToken')
  const requiresAuth = to.meta.requiresAuth

  // Si intenta ir a login o home teniendo sesión activa, redirigir a selección de taller
  if (token && (to.name === 'login' || to.name === 'home')) {
    return next('/seleccion-taller')
  }

  if (requiresAuth) {
    if (!token) {
      localStorage.removeItem('user')
      return next('/login')
    }

    const decoded = decodeToken(token)
    const expired = !decoded || (decoded.exp && decoded.exp * 1000 < Date.now())
    if (expired) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      return next('/login')
    }

    // Verificar rol si la ruta lo exige: superadmin tiene acceso universal
    if (to.meta.roles && decoded.rol !== 'superadmin' && !to.meta.roles.includes(decoded.rol)) {
      return next('/seleccion-taller')
    }
  }

  next()
})

// Actualización dinámica de metadatos SEO por ruta
const setMetaTag = (name, content) => {
  if (!content) return
  let tag = document.querySelector(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

router.afterEach((to) => {
  const defaultTitle = 'Taller Mecánico Renault en CDMX | Reparación de Autos, Afinación y Transmisiones'
  document.title = to.meta?.title || defaultTitle

  if (to.meta?.description) {
    setMetaTag('description', to.meta.description)
  }

  const robotsPolicy = to.meta?.robots || (to.meta?.requiresAuth ? 'noindex, nofollow' : 'noindex, nofollow')
  setMetaTag('robots', robotsPolicy)

  // Actualizar etiqueta canonical dinámicamente en rutas públicas indexables
  if (robotsPolicy.startsWith('index')) {
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    const cleanPath = to.path === '/' ? '/' : to.path.replace(/\/+$/, '')
    canonical.setAttribute('href', `${window.location.origin}${cleanPath}`)
  }
})

export default router
