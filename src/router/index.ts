import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/Home.vue'
import Admission from '../views/Admission.vue'
import ProfileVerification from '@/views/ProfileVerification.vue'
import ProfileEntry from '@/views/ProfileEntry.vue'
import Document from '@/views/Document.vue'
import EnrollmentLayout from '@/layouts/EnrollmentLayout.vue'
import OtpVerification from '@/views/OtpVerification.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '', name: 'home', component: Home },
    { path: '/admission', name: 'admission', component: Admission },

    {
      path: '/enrollment',
      component: EnrollmentLayout,
      children: [
        { path: '/profileverification', name: 'profileverification', component: ProfileVerification, meta: { step: 1 } },
        { path: '/otpverification', name:'otpverification', component: OtpVerification, meta: {step: 1}},
        { path: '/profileentry', name: 'profileentry', component: ProfileEntry, meta: { step: 2 } },
        { path: '/document', name: 'document', component: Document, meta: { step: 3 } },
      ],
    },
  ],
})

export default router
