<template>
  <div class="relative z-10 mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col px-3 pb-2 sm:px-4">
    <Card
      class="mt-1 flex min-h-0 w-full flex-1 flex-col rounded-lg border border-white/60 bg-blue-100 shadow-lg backdrop-blur-md">
      <CardHeader class="flex min-h-0 w-full flex-1 flex-col items-stretch p-2">
        <CardContent class="flex min-h-0 w-full flex-1 flex-col items-stretch p-0 font-serif">
          <CardTitle class="mb-0.5 block shrink-0 font-serif text-base font-bold sm:text-lg">Profile Verification</CardTitle>
          <CardDescription class="mb-1 shrink-0 font-serif text-[11px] font-normal text-black">
            Reminder: Kindly provide accurate and complete details. All fields marked with an asterisk (*) must be
            filled in. <br class="hidden sm:block" /> For names, always start with the last name
          </CardDescription>

          <hr class="mb-1 shrink-0 border-black" />

          <form novalidate class="-mr-2 flex min-h-0 w-full flex-1 flex-col gap-y-1.5 overflow-y-auto pr-0.5
         [&>div]:mx-auto [&>div]:w-full [&>div]:max-w-md
         [&::-webkit-scrollbar]:w-1.5
         [&::-webkit-scrollbar-track]:bg-transparent
         [&::-webkit-scrollbar-thumb]:rounded-full
         [&::-webkit-scrollbar-thumb]:bg-blue-950/30
         hover:[&::-webkit-scrollbar-thumb]:bg-blue-950/60" @submit.prevent="proceed">

            <!-- Last Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2">
              <Label for="lastName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                <span class="text-red-600">*</span>Last Name
              </Label>
              <Input id="lastName" :model-value="form.lastName" maxlength="50" autocomplete="family-name"
                @input="onInput($event, 'lastName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter last name" />
              <p v-if="errorInput.lastName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.lastName }}
              </p>
            </div>

            <!-- First Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2">
              <Label for="firstName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                <span class="text-red-600">*</span>First Name
              </Label>
              <Input id="firstName" :model-value="form.firstName" maxlength="50" autocomplete="given-name"
                @input="onInput($event, 'firstName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter first name" />
              <p v-if="errorInput.firstName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.firstName }}
              </p>
            </div>

            <!-- Middle Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2">
              <Label for="middleName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                <span class="text-red-600">*</span>Middle Name
              </Label>
              <Input id="middleName" :model-value="form.middleName" :disabled="form.noMiddle" maxlength="50"
                autocomplete="additional-name" @input="onInput($event, 'middleName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter middle name" />
              <p v-if="errorInput.middleName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.middleName }}
              </p>
              <label class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700 sm:col-start-2">
                <input type="checkbox" v-model="form.noMiddle" class="h-3 w-3 cursor-pointer" />
                I have no middle name
              </label>
            </div>

            <!-- Suffix -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2">
              <Label for="suffix" class="flex min-h-4 items-center text-xs font-bold text-blue-950">Suffix</Label>
              <Input id="suffix" :model-value="form.suffix" :disabled="!form.hasSuffix" maxlength="5"
                @input="onInput($event, 'suffix', cleanSuffix, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. Jr., Sr., III" />
              <p v-if="errorInput.suffix" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.suffix }}
              </p>
              <label class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700 sm:col-start-2">
                <input type="checkbox" v-model="form.hasSuffix" class="h-3 w-3 cursor-pointer" />
                I have a suffix
              </label>
            </div>

            <!-- Email -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2">
              <Label for="email" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                <span class="text-red-600">*</span>E-mail
              </Label>
              <Input id="email" type="email" :model-value="form.email" maxlength="100" autocomplete="email"
                @input="onInput($event, 'email', cleanEmail, toLower)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="testsample@gmail.com" />
              <p v-if="errorInput.email" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.email }}
              </p>
            </div>
          </form>
        </CardContent>
      </CardHeader>
    </Card>

    <p v-if="apiError" class="mt-2 text-center font-serif text-xs font-semibold text-red-300">
      {{ apiError }}
    </p>

    <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      <button type="button" @click="router.push('/')"
        class="w-full cursor-pointer rounded-lg border bg-white/80 px-4 py-1 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 sm:w-36">
        Cancel
      </button>

      <button type="button" :disabled="busy" @click="proceed"
        class="w-full cursor-pointer rounded-lg bg-white/80 px-4 py-1 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 disabled:opacity-50 sm:w-36">
        {{ busy ? 'Sending PIN...' : 'Verify Profile' }}
      </button>
    </div>

    <Dialog v-model:open="dialogShow">
      <DialogContent class="sm:max-w-sm">
        <div class="flex flex-col gap-2 p-2 text-center">
          <DialogTitle class="font-serif text-lg">Are you sure you want to proceed?</DialogTitle>
          <DialogDescription class="font-serif text-sm">
            Check any important details in your information input
          </DialogDescription>

          <div class="mt-3 flex justify-end gap-3">
            <button type="button" @click="dialogShow = false"
              class="cursor-pointer rounded-lg border border-blue-950 px-4 py-1.5 text-sm font-semibold hover:bg-gray-200">
              Review
            </button>
            <button type="button" @click="confirm"
              class="cursor-pointer rounded-lg bg-blue-950 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-900">
              Confirm
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cleanName, cleanSuffix, cleanEmail, cleanInputEvent } from '@/utils/inputCleaners'
import { isValidEmail } from '@/utils/validators'
import { useEnrollmentStore } from '@/stores/enrollment'

const store = useEnrollmentStore()
const route = useRoute()
const router = useRouter()
const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`

const toLower = (v: string) => v.toLowerCase()
const toUpper = (v: string) => v.toUpperCase()

type TextField = 'lastName' | 'firstName' | 'middleName' | 'suffix' | 'email'

const form = reactive({
  lastName: '',
  firstName: '',
  middleName: '',
  suffix: '',
  email: '',
  noMiddle: false,
  hasSuffix: false,
})

const errorInput = reactive<Record<TextField, string>>({
  lastName: '',
  firstName: '',
  middleName: '',
  suffix: '',
  email: '',
})

function onInput(e: Event, field: TextField, clean: (v: string) => string, format?: (v: string) => string) {
  form[field] = cleanInputEvent(e, clean, format)
  errorInput[field] = ''
}

watch(() => form.noMiddle, (checked) => {
  if (checked) { form.middleName = ''; errorInput.middleName = '' }
})

watch(() => form.hasSuffix, (checked) => {
  if (!checked) { form.suffix = ''; errorInput.suffix = '' }
})

function validate(): boolean {
  errorInput.lastName = form.lastName.trim() ? '' : 'Enter family name'
  errorInput.firstName = form.firstName.trim() ? '' : 'Enter first name'
  errorInput.middleName = form.noMiddle || form.middleName.trim() ? '' : 'Enter middle name or tick the box'
  errorInput.suffix = !form.hasSuffix || form.suffix.trim() ? '' : 'Enter suffix or untick the box'
  errorInput.email = isValidEmail(form.email) ? '' : 'Enter a valid e-mail'

  return Object.values(errorInput).every((msg) => !msg)
}

const dialogShow = ref(false)
const busy = ref(false)
const apiError = ref('')

function proceed() {
  if (busy.value || !validate()) return
  dialogShow.value = true
}

async function confirm() {
  dialogShow.value = false
  busy.value = true
  apiError.value = ''
  const email = form.email.trim()

  try {
    const res = await fetch(`${API_URL}/api/auth/send-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await res.json().catch(() => ({}))

    // Stay only for an invalid or already registered e-mail; the OTP page still checks the PIN
    if (res.status === 400 || res.status === 409) {
      apiError.value = data.message || 'Could not send the PIN. Check the backend terminal.'
      return
    }

    Object.assign(store.form, {
      ...form,
      status: String(route.query.status ?? 'new'),
      gradeLevel: String(route.query.grade ?? '11'),
      strand: String(route.query.strand ?? 'STEM'),
      schoolYear: String(route.query.schoolYear ?? store.form.schoolYear),
    })

    router.push({ path: '/otpverification', query: { email } })
  } catch {
    apiError.value = 'Cannot reach the server.'
  } finally {
    busy.value = false
  }
}
</script>