import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/app/layouts/AppLayout.vue'
import EnrollmentLayout from '@/layouts/EnrollmentLayout.vue'
import { useAuthStore } from '@/identity/application/authStore'
import type { Role } from '@/identity/domain/Role'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
    roles?: Role[]
    step?: number
  }
}

function homePathFor(auth: ReturnType<typeof useAuthStore>) {
  if (auth.role === 'student' && auth.user?.learnersId) {
    return `/students/${auth.user.learnersId}`
  }
  return '/dashboard'
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/identity/ui/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/enrollment',
      component: EnrollmentLayout,
      meta: { public: true },
      children: [
        {
          path: '/register',
          alias: '/profileverification',
          name: 'register',
          component: () => import('@/identity/ui/ProfileVerification.vue'),
          meta: { step: 1, public: true },
        },
        {
          path: '/admission',
          name: 'admission',
          component: () => import('@/identity/ui/Admission.vue'),
          meta: { step: 1, public: true },
        },
        {
          path: '/otpverification',
          name: 'otp',
          component: () => import('@/identity/ui/OtpPinVerification.vue'),
          meta: { step: 1, public: true },
        },
        {
          path: '/profileentry',
          name: 'profileentry',
          component: () => import('@/identity/ui/ProfileEntry.vue'),
          meta: { step: 2, public: true },
        },
        {
          path: '/document',
          name: 'document',
          component: () => import('@/identity/ui/Document.vue'),
          meta: { step: 3, public: true },
        },
      ],
    },
    {
      path: '/',
      component: AppLayout,
      redirect: () => homePathFor(useAuthStore()),
      children: [
        {
          path: 'dashboard',
          component: () => import('@/dashboard/ui/DashboardPage.vue'),
          meta: { title: 'Dashboard', roles: ['admin', 'teacher'] },
        },
        {
          path: 'students',
          component: () => import('@/learner/ui/StudentsPage.vue'),
          meta: { title: 'Students', roles: ['admin', 'teacher'] },
        },
        {
          path: 'students/:id',
          component: () => import('@/learner/ui/StudentsProfilePage.vue'),
          meta: { title: 'Student profile', roles: ['admin', 'teacher', 'student'] },
        },
        {
          path: 'settings',
          component: () => import('@/app/ui/SettingsPage.vue'),
          meta: { title: 'Settings' },
        },
        {
          path: 'my-section',
          component: () => import('@/section/ui/SectionPage.vue'),
          meta: { title: 'My Section', roles: ['student'] },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // Already logged in: skip the login page
  if (to.name === 'login' && auth.isLoggedIn) {
    return homePathFor(auth)
  }

  // Public pages (Login + Enrollment Wizard) are open to everyone
  if (to.meta.public) return true

  // Everything else needs a login
  if (!auth.isLoggedIn) return { name: 'login' }

  // Students can ONLY view their own /students/:id page, /my-section, or /settings
  if (auth.role === 'student') {
    if (!auth.user?.learnersId) {
      auth.logout()
      return { name: 'login' }
    }
    const myProfile = `/students/${auth.user.learnersId}`
    if (to.path !== myProfile && to.path !== '/my-section' && to.path !== '/settings') {
      return myProfile
    }
    return true
  }

  // Wrong role: send them to their role's home page
  if (to.meta.roles && auth.role && !to.meta.roles.includes(auth.role)) {
    return homePathFor(auth)
  }

  return true
})

export default router