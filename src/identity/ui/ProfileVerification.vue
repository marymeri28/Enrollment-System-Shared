<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  cleanContact,
  cleanEmail,
  cleanInputEvent,
  cleanName,
  cleanSuffix,
} from '@/utils/inputCleaners'
import { isValidContact, isValidEmail } from '@/utils/validators'

const toLower = (v: string) => v.toLowerCase()
const toUpper = (v: string) => v.toUpperCase()

const route = useRoute()
const router = useRouter()

type TextField =
  | 'lastName'
  | 'firstName'
  | 'middleName'
  | 'mothersName'
  | 'fathersName'
  | 'legalGuardian'
  | 'suffix'
  | 'email'
  | 'contact'

const form = reactive({
  lastName: '',
  firstName: '',
  middleName: '',
  mothersName: '',
  fathersName: '',
  legalGuardian: '',
  suffix: '',
  email: '',
  contact: '',
  noMiddle: false,
  hasSuffix: false,
})

const errorInput = reactive<Record<TextField, string>>({
  lastName: '',
  firstName: '',
  middleName: '',
  mothersName: '',
  fathersName: '',
  legalGuardian: '',
  suffix: '',
  email: '',
  contact: '',
})

function onInput(
  e: Event,
  field: TextField,
  clean: (v: string) => string,
  format?: (v: string) => string
) {
  form[field] = cleanInputEvent(e, clean, format)
  errorInput[field] = ''
}

watch(
  () => form.noMiddle,
  (checked) => {
    if (checked) {
      form.middleName = ''
      errorInput.middleName = ''
    }
  }
)

watch(
  () => form.hasSuffix,
  (checked) => {
    if (!checked) {
      form.suffix = ''
      errorInput.suffix = ''
    }
  }
)

function validate(): boolean {
  errorInput.lastName = form.lastName.trim() ? '' : 'Enter family name'
  errorInput.firstName = form.firstName.trim() ? '' : 'Enter first name'
  errorInput.middleName = form.noMiddle || form.middleName.trim() ? '' : 'Enter middle name or tick the box'
  errorInput.suffix = !form.hasSuffix || form.suffix.trim() ? '' : 'Enter suffix or untick the box'
  errorInput.email = isValidEmail(form.email) ? '' : 'Enter a valid e-mail'
  errorInput.contact = isValidContact(form.contact) ? '' : 'Use the format 09XX-XXX-XXXX'
  errorInput.mothersName = form.mothersName.trim() ? '' : "Enter mother's maiden name"
  errorInput.fathersName = form.fathersName.trim() ? '' : "Enter father's name"
  errorInput.legalGuardian = form.legalGuardian.trim() ? '' : "Enter guardian's name"

  return Object.values(errorInput).every((msg) => !msg)
}

const dialogShow = ref(false)

function proceed() {
  if (!validate()) return
  dialogShow.value = true
}

function confirm() {
  dialogShow.value = false

  // Persist Step 1 + Select-a-Track query data so Step 2 (ProfileEntry) & Step 3 (Document) can submit it
  sessionStorage.setItem(
    'enrollment_step1',
    JSON.stringify({
      ...form,
      status: route.query.status ?? 'new',
      grade: route.query.grade ?? '11',
      strand: route.query.strand ?? 'STEM',
      schoolYear: route.query.schoolYear ?? '2026-2027',
    })
  )

  router.push('/profileentry')
}
</script>


<template>
  <div class="relative z-10 flex min-h-0 w-full max-w-xl flex-1 flex-col px-3 pb-2 sm:px-6">
    <Card class="mt-1 flex min-h-0 w-full flex-1 flex-col rounded-lg bg-blue-100 shadow-lg">
      <CardHeader class="flex min-h-0 w-full flex-1 flex-col items-stretch p-2">
        <CardContent class="flex min-h-0 w-full flex-1 flex-col items-stretch p-0 font-serif">
          <CardTitle class="mb-3 shrink-0 text-lg sm:text-2xl text-center ">Profile Verification</CardTitle>

          <form novalidate class="-mr-2 flex min-h-0 w-full flex-1 flex-col gap-y-1.5 overflow-y-auto pr-0.5
         [&>div]:mx-auto [&>div]:w-full [&>div]:max-w-md
         [&::-webkit-scrollbar]:w-1.5
         [&::-webkit-scrollbar-track]:bg-transparent
         [&::-webkit-scrollbar-thumb]:rounded-full
         [&::-webkit-scrollbar-thumb]:bg-blue-950/30
         hover:[&::-webkit-scrollbar-thumb]:bg-blue-950/60" @submit.prevent="proceed">

          
           

            <!-- LastName -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="lastName" class="font-serif text-xs sm:text-right">Last Name:</Label>
              <Input id="lastName" :model-value="form.lastName" maxlength="50" autocomplete="family-name"
                @input="onInput($event, 'lastName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter last name" />
              <p v-if="errorInput.lastName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.lastName }}
              </p>
            </div>

            <!-- FirstName -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="firstName" class="font-serif text-xs sm:text-right">First Name:</Label>
              <Input id="firstName" :model-value="form.firstName" maxlength="50" autocomplete="given-name"
                @input="onInput($event, 'firstName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter first name" />
              <p v-if="errorInput.firstName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.firstName }}
              </p>
            </div>

            <!-- MiddleName -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="middleName" class="font-serif text-xs sm:text-right">Middle Name:</Label>
              <Input id="middleName" :model-value="form.middleName" :disabled="form.noMiddle" maxlength="50"
                autocomplete="additional-name" @input="onInput($event, 'middleName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter middle name" />
              <p v-if="errorInput.middleName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.middleName }}
              </p>
              <label
                class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700 sm:col-start-2">
                <input type="checkbox" v-model="form.noMiddle" class="h-3 w-3 cursor-pointer" />
                I have no middle name
              </label>
            </div>

            <!-- Suffix -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="suffix" class="font-serif text-xs sm:text-right">Suffix:</Label>
              <Input id="suffix" :model-value="form.suffix" :disabled="!form.hasSuffix" maxlength="5"
                @input="onInput($event, 'suffix', cleanSuffix, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. Jr., Sr., III" />
              <p v-if="errorInput.suffix" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.suffix }}
              </p>
              <label
                class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700 sm:col-start-2">
                <input type="checkbox" v-model="form.hasSuffix" class="h-3 w-3 cursor-pointer" />
                I have a suffix
              </label>
            </div>

            <!-- Email -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="email" class="font-serif text-xs sm:text-right">E-mail:</Label>
              <Input id="email" type="email" :model-value="form.email" maxlength="100" autocomplete="email"
                @input="onInput($event, 'email', cleanEmail, toLower)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="testsample@gmail.com" />
              <p v-if="errorInput.email" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.email }}
              </p>
            </div>

            <!-- ContactNum -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="contact" class="font-serif text-xs sm:text-right">Contact Number:</Label>
              <Input id="contact" type="tel" inputmode="numeric" :model-value="form.contact" maxlength="13"
                autocomplete="tel" @input="onInput($event, 'contact', cleanContact)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="09XX-XXX-XXXX" />
              <p v-if="errorInput.contact" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.contact }}
              </p>
            </div>

            <!-- Mother's Maiden Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="mothersName" class="font-serif text-xs sm:text-right">Mother's Maiden Name:</Label>
              <Input id="maindenName" :model-value="form.mothersName" maxlength="50" autocomplete="given-name"
                @input="onInput($event, 'mothersName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter Mother's maiden name" />
              <p v-if="errorInput.mothersName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.mothersName }}
              </p>
            </div>

            <!-- Father's Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="fathersName" class="font-serif text-xs sm:text-right">Fathers Name:</Label>
              <Input id="fathersName" :model-value="form.fathersName" maxlength="50" autocomplete="given-name"
                @input="onInput($event, 'fathersName', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter Father's name" />
              <p v-if="errorInput.fathersName" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.fathersName }}
              </p>
            </div>

            <!-- Guardian's Name -->
            <div class="grid grid-cols-1 items-center gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-x-2 sm:gap-y-0.5">
              <Label for="legalGuardian" class="font-serif text-xs sm:text-right">Guardian's Name:</Label>
              <Input id="legalGuardian" :model-value="form.legalGuardian" maxlength="50" autocomplete="given-name"
                @input="onInput($event, 'legalGuardian', cleanName, toUpper)"
                class="h-7 rounded-lg border border-gray-400 bg-gray-100 px-2 py-0 text-xs"
                placeholder="Enter guardian's name" />
              <p v-if="errorInput.legalGuardian" class="text-[11px] leading-tight text-red-900 sm:col-start-2">
                {{ errorInput.legalGuardian }}
              </p>
            </div>

          </form>
        </CardContent>
      </CardHeader>
    </Card>

    <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      <button type="button" @click="router.push('/')"
        class="w-full cursor-pointer rounded-lg border bg-white/80 px-4 py-1 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 sm:w-36">
        Cancel
      </button>

      <button type="button" @click="proceed"
        class="w-full cursor-pointer rounded-lg bg-white/80 px-4 py-1 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 sm:w-36">
        Verify Profile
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
