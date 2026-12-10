<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuthStore } from '@/identity/application/authStore'

const router = useRouter()
const auth = useAuthStore()

// Login form state
const email = ref('')
const password = ref('')
const emailError = ref('')
const passwordError = ref('')
const loggingIn = ref(false)

// "Select a Track" dialog state
const showDialog = ref(false)
const status = ref('')
const gradeLevel = ref('')
const track = ref('')
const schoolYear = ref('2026-2027')

const errorSelect = reactive({
  status: '',
  gradeLevel: '',
  track: '',
  schoolYear: '',
})

function goDialog() {
  errorSelect.status = ''
  errorSelect.gradeLevel = ''
  errorSelect.track = ''
  errorSelect.schoolYear = ''
  showDialog.value = true
}

function proceed() {
  let valid = true
  if (!status.value) {
    errorSelect.status = 'Please select a status'
    valid = false
  }
  if (!gradeLevel.value) {
    errorSelect.gradeLevel = 'Please select a grade level'
    valid = false
  }
  if (!track.value) {
    errorSelect.track = 'Please select a strand'
    valid = false
  }
  if (!schoolYear.value) {
    errorSelect.schoolYear = 'School year is required'
    valid = false
  }

  if (!valid) return

  const strandMap: Record<string, string> = {
    stem: 'STEM',
    'be/abm': 'BE',
    assh: 'ASSH',
    techpro: 'TECHPRO',
  }

  showDialog.value = false
  router.push({
    path: '/register',
    query: {
      status: status.value,
      grade: gradeLevel.value,
      strand: strandMap[track.value] ?? 'STEM',
      schoolYear: schoolYear.value,
    },
  })
}

async function login() {
  emailError.value = ''
  passwordError.value = ''

  if (!email.value.trim()) {
    emailError.value = 'Email address is required'
    return
  }
  if (!password.value) {
    passwordError.value = 'Password is required'
    return
  }

  loggingIn.value = true
  try {
    await auth.login(email.value.trim(), password.value)

    if (auth.role === 'student' && auth.user?.learnersId) {
      router.push(`/students/${auth.user.learnersId}`)
    } else if (auth.role === 'teacher') {
      router.push('/sections')
    } else {
      router.push('/dashboard')
    }
  } catch (err: any) {
    passwordError.value = err.message || 'Invalid email or password'
  } finally {
    loggingIn.value = false
  }
}
</script>

<template>
  <div class="flex min-h-dvh w-full flex-col select-none md:h-dvh md:flex-row md:overflow-hidden">

    <!-- LEFT: image + logos -->
    <section
      class="relative flex min-h-64 flex-1 flex-col items-center justify-center overflow-hidden px-6 py-10 md:min-h-0 md:w-7/12 md:flex-none">
      <img src="@/assets2/school.jpeg" alt="Background"
        class="absolute inset-0 h-full w-full scale-110 object-cover blur-sm" />
      <div class="absolute inset-0 bg-black/70"></div>

      <div class="relative z-10 flex flex-col items-center text-center">
        <div class="flex items-center justify-center gap-2">
          <img src="@/assets2/division.png" alt="deped seal" class="h-10 w-10 object-contain sm:h-12 sm:w-12" />
          <img src="@/assets2/mccnhslogo-Photoroom.png" alt="mccnhslogo"
            class="h-20 w-20 object-contain sm:h-28 sm:w-28 lg:h-32 lg:w-32" />
          <img src="@/assets2/kagawaran.png" alt="school seal" class="h-8 w-8 object-contain sm:h-11 sm:w-11" />
        </div>

        <h1 class="mt-3 font-['Bevan'] text-6xl tracking-wide text-white drop-shadow-lg sm:text-7xl">
          ComEs
        </h1>
        <p class="mt-1 font-serif text-base text-white/90 sm:text-xl">MCCNHS Enrollment System</p>
        <p class="mt-3 font-serif text-sm text-gold-light sm:text-base">
          No Long wait, No Sunburn Fate—<br />
          Register Online Before It's Late!
        </p>
      </div>

      <img src="@/assets2/depedlogo-Photoroom.png" alt="depedlogo"
        class="absolute bottom-3 left-3 z-10 hidden h-12 w-24 object-contain md:block" />
      <img src="@/assets2/Mandaue_City_Seal.png" alt="mandauelogo"
        class="absolute bottom-3 left-28 z-10 hidden h-12 w-12 object-contain md:block" />
    </section>

    <!-- RIGHT: forms -->
    <section
      class="flex w-full flex-1 items-start justify-center border-t-4 border-gold bg-slate-300 p-4 sm:p-6 md:w-5/12 md:flex-none md:items-center md:overflow-y-auto md:border-l-4 md:border-t-0">
      <div class="flex w-full max-w-sm flex-col gap-3 font-serif">

        <!-- Register -->
        <div class="rounded-lg border border-gray-400 bg-white/70 p-3">
          <p class="mb-3 text-sm">For New Enrollees, click the Register button below</p>
          <button @click="goDialog"
            class="w-full cursor-pointer rounded-lg border border-gray-500 bg-white px-7 py-2 text-center text-sm font-semibold text-blue-950 hover:bg-gray-200">
            Register
          </button>
          <p class="mt-3 text-sm">The Register button is only enabled during enrollment periods</p>
        </div>

        <!-- Login -->
        <div class="rounded-lg border border-gray-400 bg-white/70 p-3">
          <p class="mb-4 text-sm">For students/applicants with existing account, login here</p>

          <div class="flex flex-col gap-2">
            <label for="email" class="text-sm">Email Address</label>
            <Input id="email" v-model="email" placeholder="Enter your email"
              class="rounded-lg border border-gray-300 p-2 text-sm text-black" />
            <p v-if="emailError" class="text-[13px] text-red-900">{{ emailError }}</p>

            <label for="password" class="text-sm">Password</label>
            <Input id="password" v-model="password" type="password" placeholder="Enter your password"
              class="rounded-lg border border-gray-300 p-2 text-sm" />
            <p v-if="passwordError" class="text-[13px] text-red-900">{{ passwordError }}</p>
          </div>

        <div class="flex justify-end py-2">
            <RouterLink to="/forgot-password" class="text-[13px] text-blue-950 hover:underline">
              Forgot Password?
            </RouterLink>
          </div>

          <div class="flex gap-3">
            <button @click="login"
              class="flex-1 cursor-pointer rounded-lg border border-gray-300 px-5 py-1.5 text-sm font-semibold text-blue-950 hover:bg-gray-200">
              Login
            </button>
            <RouterLink to="/"
              class="flex-1 cursor-pointer rounded-lg border border-blue-950 px-5 py-1.5 text-center text-sm font-semibold text-blue-950 hover:bg-gray-200">
              Cancel
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Register dialog -->
    <Dialog v-model:open="showDialog">
      <DialogContent class="sm:max-w-sm">
        <div class="flex flex-col gap-2 p-3 text-center">
          <DialogTitle class="font-serif text-[20px]">Select a Track</DialogTitle>
          <DialogDescription class="font-serif text-sm">
            Please select a Grade Level, Track, Status, and School Year
          </DialogDescription>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="proceed">
          <div class="grid grid-cols-1 items-start sm:grid-cols-3">
            <Label class="pt-2 font-serif text-sm">Status</Label>
            <div class="sm:col-span-2">
              <Select v-model="status" @update:model-value="errorSelect.status = ''">
                <SelectTrigger class="w-full"><SelectValue placeholder="Select a status" /></SelectTrigger>
                <SelectContent class="font-serif text-sm">
                  <SelectItem value="continuing">Continuing</SelectItem>
                  <SelectItem value="transferee">Transferee</SelectItem>
                  <SelectItem value="balik-aral">Balik-Aral</SelectItem>
                  <SelectItem value="alternative learning system (als)">Alternative Learning System (ALS)</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errorSelect.status" class="mt-1 text-xs text-red-900">{{ errorSelect.status }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 items-start sm:grid-cols-3">
            <Label class="pt-2 font-serif text-sm">Grade Level</Label>
            <div class="sm:col-span-2">
              <Select v-model="gradeLevel" @update:model-value="errorSelect.gradeLevel = ''">
                <SelectTrigger class="w-full"><SelectValue placeholder="Select a grade level" /></SelectTrigger>
                <SelectContent class="font-serif text-sm">
                  <SelectItem value="11">11</SelectItem>
                  <SelectItem value="12">12</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errorSelect.gradeLevel" class="mt-1 text-xs text-red-900">{{ errorSelect.gradeLevel }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 items-start sm:grid-cols-3">
            <Label class="pt-2 font-serif text-sm">Strand</Label>
            <div class="sm:col-span-2">
              <Select v-model="track" @update:model-value="errorSelect.track = ''">
                <SelectTrigger class="w-full"><SelectValue placeholder="Select a strand" /></SelectTrigger>
                <SelectContent class="font-serif text-sm">
                  <SelectItem value="stem">STEM</SelectItem>
                  <SelectItem value="be/abm">BE/ABM</SelectItem>
                  <SelectItem value="assh">ASSH</SelectItem>
                  <SelectItem value="techpro">TECHPRO</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="errorSelect.track" class="mt-1 text-xs text-red-900">{{ errorSelect.track }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 items-start sm:grid-cols-3">
            <Label for="schoolYear" class="pt-2 font-serif text-sm">School Year</Label>
            <div class="sm:col-span-2">
              <Input id="schoolYear" v-model="schoolYear" readonly
                class="w-full cursor-not-allowed bg-gray-100 font-serif text-sm" />
              <p v-if="errorSelect.schoolYear" class="mt-1 text-xs text-red-900">{{ errorSelect.schoolYear }}</p>
            </div>
          </div>

          <div class="flex justify-center">
            <button type="submit"
              class="m-2 h-8 w-25 cursor-pointer rounded-lg border border-gray-500 font-serif text-sm font-semibold text-black hover:bg-gray-200">
              Proceed
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>