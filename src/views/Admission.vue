<template>
  <div class="h-dvh overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">

    <div class="relative flex min-h-dvh w-full flex-col select-none">
      <img src="../assets/school.jpeg" alt="Background"
        class="fixed inset-0 h-full w-full scale-110 object-cover blur-sm" />
      <div class="fixed inset-0 bg-black/80"></div>

      <header
        class="relative z-20 mb-4 flex shrink-0 flex-col items-center justify-center gap-2 px-4 pt-4 text-center sm:flex-row sm:text-left">
        <img src="../assets/mccnhslogo-Photoroom.png" alt="mccnhslogo"
          class="h-16 w-16 object-contain sm:h-20 sm:w-20 lg:h-28 lg:w-28" />
        <div>
          <h1 class="font-serif text-4xl text-white drop-shadow-lg sm:text-5xl lg:text-6xl">ComEs</h1>
          <p class="font-serif text-sm text-white/90 sm:text-lg lg:text-xl">MCCNHS Enrollment System</p>
        </div>
      </header>

      <main class="relative z-10 flex flex-1 flex-col items-center px-4 pb-6">
        <div class="flex w-full max-w-xl flex-col gap-3">

          <Card class="w-full rounded-lg bg-blue-100 shadow-lg">
            <CardHeader class="p-4">
              <CardContent class="p-0 font-serif">
                <template v-if="isValidGrade">
                  <CardTitle class="mb-3 text-center text-lg sm:text-2xl">Grade {{ grade }}</CardTitle>

                  <section>
                    <CardTitle class="text-lg sm:text-xl">Steps</CardTitle>
                    <ul class="mt-2 list-disc space-y-1 pl-6 text-sm">
                      <li v-for="step in steps" :key="step">{{ step }}</li>
                    </ul>
                  </section>

                  <section class="mt-4">
                    <CardTitle class="text-lg sm:text-xl">Requirements</CardTitle>
                    <ul class="mt-2 list-disc space-y-1 pl-6 text-sm">
                      <li v-for="req in requirements" :key="req">{{ req }}</li>
                    </ul>
                  </section>
                </template>

                <p v-else class="text-sm">
                  No Grade Level Selected. Please go back and choose one.
                </p>
              </CardContent>
            </CardHeader>
          </Card>

          <div class="flex items-start gap-2 font-serif text-[13px] text-white sm:text-sm">
            <input id="agree" type="checkbox" v-model="agreed" class="mt-1 h-3.5 w-3.5 shrink-0 cursor-pointer" />
            <label for="agree">
              I have read and agree to the
              <button type="button" @click="showTerms = true" class="text-amber-500 underline hover:text-amber-200">
                Terms and Conditions
              </button>
              and the Data Privacy notice.
            </label>
          </div>

          <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button @click="router.push('/')"
              class="w-full cursor-pointer rounded-lg border bg-white/80 px-4 py-1.5 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 sm:w-36">
              Back
            </button>

            <button :disabled="!agreed || !isValidGrade" @click="router.push('/profileverification')"
              class="w-full cursor-pointer rounded-lg bg-white/80 px-4 py-1.5 font-serif text-sm font-semibold text-blue-950 enabled:hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-36">
              Proceed
            </button>
          </div>

        </div>
      </main>
    </div>

    <Dialog v-model:open="showTerms">
      <DialogContent class="flex max-h-[85dvh] flex-col gap-0 p-0 font-serif sm:max-w-xl">
        <div class="border-b p-4 pr-12">
          <DialogTitle class="text-lg sm:text-xl">Terms and Conditions</DialogTitle>
          <DialogDescription class="text-xs sm:text-[13px]">
            ComEs (MCCNHS Online Enrollment System) · Last updated: December 11, 2026
          </DialogDescription>
        </div>

        <div class="flex-1 space-y-4 overflow-y-auto p-4 text-[13px] leading-relaxed sm:text-sm">
          <p>
            By using ComEs, you confirm that you have read, understood, and agreed to these Terms and Conditions.
            If you do not agree, please do not proceed with the online enrollment.
          </p>

          <section v-for="(section, i) in terms" :key="section.title" class="space-y-2">
            <h3 class="text-sm font-semibold sm:text-base">{{ i + 1 }}. {{ section.title }}</h3>
            <p v-for="text in section.intro" :key="text">{{ text }}</p>
            <ul v-if="section.items" class="list-disc space-y-1 pl-5">
              <li v-for="item in section.items" :key="item">{{ item }}</li>
            </ul>
            <p v-for="text in section.outro" :key="text">{{ text }}</p>
          </section>
        </div>

        <div class="flex justify-end border-t p-3">
          <button type="button" @click="agreeAndClose"
            class="cursor-pointer rounded-lg bg-blue-950 px-4 py-1.5 font-serif text-sm font-semibold text-white hover:bg-blue-900">
            I Agree
          </button>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>


<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Card,
  CardHeader,
  CardContent
} from '@/components/ui/card'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import { useRouter, useRoute } from 'vue-router'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'

const agreed = ref(false)
const showTerms = ref(false)
const router = useRouter()
const route = useRoute()

function agreeAndClose() {
  agreed.value = true
  showTerms.value = false
}

const requirementsByGrade: Record<string, string[]> = {
  '11': [
    'PSA Birth Certificate (NSO is still acceptable but PSA is preferred)',
    "Learner's Report Card (SF 9)",
    'Recent 2x2 Photos (1 pc only)',
    '1 Long Folder (Green-Male/Orange-Female)',
    'Certificate of Good Moral Character'
  ],
  '12': [
    'Original SF9 (Report Card)',
    'Enrollment Confirmation Slip'
  ]
}

const stepsByGrade: Record<string, string[]> = {
  '11': [
    'Profile Verification',
    'Profile Entry',
    'Document Submission'
  ],
  '12': [
    'Profile Verification',
    'Profile Entry',
    'Document Submission'
  ]
}

const grade = computed(() => String(route.query.grade ?? ''))
const isValidGrade = computed(() => grade.value in requirementsByGrade)
const requirements = computed(() => requirementsByGrade[grade.value] ?? [])
const steps = computed(() => stepsByGrade[grade.value] ?? [])

interface TermsSection {
  title: string
  intro?: string[]
  items?: string[]
  outro?: string[]
}

const terms: TermsSection[] = [
  {
    title: 'About the System',
    intro: [
      'ComEs is the online enrollment system of Mandaue City Comprehensive National High School ("the School"). It is used to collect enrollment information and documents, and to help the School process the enrollment of learners.'
    ]
  },
  {
    title: 'Who May Use It',
    items: [
      "The applicant must be a prospective or current learner of the School, or the learner's parent/guardian acting on the learner's behalf.",
      "If the learner is a minor, the parent or legal guardian is responsible for the registration and confirms that they have the authority to provide the learner's information.",
      'Registration is only available during official enrollment periods announced by the School.'
    ]
  },
  {
    title: 'Accuracy of Information and Documents',
    items: [
      'You must give complete, true, and correct information and submit only authentic documents.',
      'Submitting false, altered, or fabricated information or documents may lead to cancellation of the enrollment, denial of admission, and other action allowed by school policy and applicable law.',
      'You are responsible for updating the School if any information changes.'
    ]
  },
  {
    title: 'Enrollment Is Not Automatic',
    items: [
      'Completing the online process does not guarantee enrollment or a slot in a grade level, track, or section.',
      'Enrollment is confirmed only after the School verifies your information and original documents, and after any required in-person steps.',
      'The School may accept, hold, or decline an application based on slot availability, eligibility, and DepEd guidelines.'
    ]
  },
  {
    title: 'Data Privacy',
    intro: [
      'The School processes personal information in accordance with the Data Privacy Act of 2012 (Republic Act No. 10173) and its implementing rules.'
    ],
    items: [
      'Information collected: learner and guardian details (including name, birthdate, sex, address, religion, Indigenous community membership and disability, if any), contact information, previous school and academic records, grade level, strand, status, uploaded documents, and account login details.',
      'Purpose: enrollment, verification, class and record management, communication with learners and parents, and compliance with DepEd requirements.',
      'Sharing: information is shared only with authorized School personnel and with DepEd or other government bodies when required by law. It is not sold or used for advertising.',
      'Protection and retention: the School applies reasonable security measures and keeps records only as long as needed for the purposes above or as required by law and DepEd retention rules.',
      'Your rights: you may ask to access, correct, or object to the processing of your information, and may file a complaint with the National Privacy Commission, as provided by law.',
      'Consent: by proceeding, you (and the parent/guardian, if the learner is a minor) consent to the collection and processing described above.'
    ]
  },
  {
    title: 'Account Security',
    items: [
      'Keep your login details confidential. You are responsible for all activity under your account.',
      'Notify the School immediately if you suspect unauthorized use.',
      'The School is not responsible for losses caused by you sharing your credentials.'
    ]
  },
  {
    title: 'Acceptable Use',
    intro: ['You agree not to:'],
    items: [
      'Provide false information or impersonate another person.',
      'Attempt to access, alter, or damage the system, other accounts, or data without permission.',
      'Upload malware, offensive, unlawful, or irrelevant content.',
      'Use automated tools to submit multiple or fake registrations.'
    ],
    outro: ['Violations may result in suspension or removal of your account and cancellation of your application.']
  },
  {
    title: 'Intellectual Property',
    intro: [
      "The ComEs name, logos, design, and software, as well as the School's name, seal, and logos, belong to their respective owners. You may not copy, modify, or reuse them without written permission. The DepEd and city seals are used with their owners' authority."
    ]
  },
  {
    title: 'System Availability and Limitation of Liability',
    items: [
      'The system is provided "as is." The School and the system\'s developers do not guarantee uninterrupted or error-free service.',
      "The system may be unavailable due to maintenance, power or internet problems, or other causes beyond the School's control.",
      "To the extent allowed by law, the School and the system's developers are not liable for losses resulting from technical failures, delays, incorrect information you provided, unauthorized access caused by your own negligence, or events beyond reasonable control.",
      'Nothing in these Terms limits any right you have under Philippine law that cannot be waived.'
    ]
  },
  {
    title: 'Cancellation and Changes',
    items: [
      'The School may suspend, cancel, or reject an application that violates these Terms or school policy.',
      'You may request to withdraw your application by contacting the School.',
      'The School may update these Terms at any time. Continued use of the system after an update means you accept the revised Terms.'
    ]
  },
  {
    title: 'Governing Law',
    intro: [
      'These Terms are governed by the laws of the Republic of the Philippines. Any dispute shall be brought before the proper courts of Mandaue City, Cebu.'
    ]
  },
  {
    title: 'Contact',
    intro: ['For questions or privacy concerns, contact the School:'],
    items: [
      'Email: 303199@deped.gov.ph',
      'Phone: (032) 328 5736',
      'Address: J.L. Briones Street, Centro, Mandaue City, Philippines, 6014'
    ]
  }
]
</script>