import { createRouter, createWebHistory, START_LOCATION } from 'vue-router'

import Home from '../views/Home.vue'
import Admission from '../views/Admission.vue'
import ProfileVerification from '@/views/ProfileVerification.vue'
import ProfileEntry from '@/views/ProfileEntry.vue'
import Document from '@/views/Document.vue'
import EnrollmentLayout from '@/layouts/EnrollmentLayout.vue'
import OtpVerification from '@/views/OtpVerification.vue'
import ForgotPassword from '@/views/ForgotPassword.vue'
import { isEnrollmentOpen } from '@/utils/schoolYear'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '', name: 'home', component: Home },
    { path: '/admission', name: 'admission', component: Admission },
    { path: '/forgotpassword', name: 'forgotpassword', component: ForgotPassword },


    {
      path: '/enrollment',
      component: EnrollmentLayout,
      children: [
        { path: '/profileverification', name: 'profileverification', component: ProfileVerification, meta: { step: 1 } },
        { path: '/otpverification', name: 'otpverification', component: OtpVerification, meta: { step: 1 } },
        { path: '/profileentry', name: 'profileentry', component: ProfileEntry, meta: { step: 2 } },
        { path: '/document', name: 'document', component: Document, meta: { step: 3 } },
      ],
    },
  ],
})


router.beforeEach((to, from) => {
  // opened by typing the URL (not by clicking inside the app)
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const typed = from === START_LOCATION && nav?.type !== 'reload'
  if (typed && to.path !== '/') return { name: 'home' }

  const step = Number(to.meta.step ?? 0)
  if (!step) return true

  if (!isEnrollmentOpen()) return { name: 'home' }
  if (step >= 2 && !sessionStorage.getItem('verified')) return { name: 'profileverification' }
  if (step >= 3 && !sessionStorage.getItem('profileDone')) return { name: 'profileentry' }
  return true
})

export default router
