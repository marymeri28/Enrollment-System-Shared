<template>
  <div class="relative z-10 mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col px-3 pb-2 sm:px-4">
    <Card
      class="mt-1 flex min-h-0 w-full flex-1 flex-col rounded-lg border border-white/60 bg-blue-100 shadow-lg backdrop-blur-md">
      <CardHeader class="flex min-h-0 w-full flex-1 flex-col items-stretch p-2">
        <CardContent class="flex min-h-0 w-full flex-1 flex-col items-stretch p-0 font-serif">
          <CardTitle class="mb-0.5 block shrink-0 font-serif text-base font-bold sm:text-lg">Profile Entry</CardTitle>
          <CardDescription class="mb-1 shrink-0 font-serif text-[11px] font-normal text-black">
            Reminder: Kindly provide accurate and complete details. All fields marked with an asterisk (*) must be
            filled in. <br class="hidden sm:block" /> For names, always start with the last name
          </CardDescription>

          <hr class="mb-1 shrink-0 border-black" />

          <!-- scroll area -->
          <div class="-mr-2 min-h-0 flex-1 overflow-y-auto pr-2
                      [&::-webkit-scrollbar]:w-1.5
                      [&::-webkit-scrollbar-track]:bg-transparent
                      [&::-webkit-scrollbar-thumb]:rounded-full
                      [&::-webkit-scrollbar-thumb]:bg-blue-950/30
                      hover:[&::-webkit-scrollbar-thumb]:bg-blue-950/60">

            <form class="grid grid-cols-1 gap-x-2 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent>

              <!-- School Year -->
              <div class="flex flex-col gap-0.5">
                <Label for="schoolYear" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>School Year
                </Label>
                <Input id="schoolYear" type="text" :model-value="form.schoolYear" readonly
                  class="h-7 w-full cursor-not-allowed rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs" />
                <p v-if="errors.schoolYear" class="text-[11px] text-red-900">{{ errors.schoolYear }}</p>
              </div>

              <!-- Grade Level -->
              <div class="flex flex-col gap-0.5">
                <Label for="gradeLevel" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Grade Level
                </Label>
                <Input id="gradeLevel" type="text" inputmode="numeric" maxlength="2" :model-value="form.gradeLevel"
                  @input="onInput($event, 'gradeLevel', cleanDigits(2))"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter grade level to enroll" />
                <p v-if="errors.gradeLevel" class="text-[11px] text-red-900">{{ errors.gradeLevel }}</p>
              </div>

              <!-- LRN -->
              <div class="flex flex-col gap-0.5 sm:col-span-2 lg:row-start-1 lg:col-start-3">
                <Label for="lrn" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Learners Reference No. (LRN)
                </Label>
                <Input id="lrn" type="text" inputmode="numeric" maxlength="12" :model-value="form.lrn"
                  @input="onInput($event, 'lrn', cleanDigits(12))"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter LRN if applicable" />
                <p v-if="errors.lrn" class="text-[11px] text-red-900">{{ errors.lrn }}</p>
              </div>

              <hr class="col-span-full border-black lg:row-start-2" />

              <!-- Last Name -->
              <div class="flex flex-col gap-0.5 lg:row-start-3 lg:col-start-1">
                <Label for="lastName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Last Name
                </Label>
                <Input id="lastName" type="text" maxlength="50" :model-value="form.lastName"
                  @input="onInput($event, 'lastName', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter last name" />
                <p v-if="errors.lastName" class="text-[11px] text-red-900">{{ errors.lastName }}</p>
              </div>

              <!-- First Name -->
              <div class="flex flex-col gap-0.5 lg:row-start-3 lg:col-start-2">
                <Label for="firstName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>First Name
                </Label>
                <Input id="firstName" type="text" maxlength="50" :model-value="form.firstName"
                  @input="onInput($event, 'firstName', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter first name" />
                <p v-if="errors.firstName" class="text-[11px] text-red-900">{{ errors.firstName }}</p>
              </div>

              <!-- Middle Name -->
              <div class="flex flex-col gap-0.5 lg:row-start-3 lg:col-start-3">
                <Label for="middleName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Middle Name
                </Label>
                <Input id="middleName" type="text" maxlength="50" :model-value="form.middleName"
                  :disabled="form.noMiddle" @input="onInput($event, 'middleName', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter middle name" />
                <label class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700">
                  <input type="checkbox" v-model="form.noMiddle" class="h-3 w-3 cursor-pointer" />
                  I have no middle name
                </label>
                <p v-if="errors.middleName" class="text-[11px] text-red-900">{{ errors.middleName }}</p>
              </div>

              <!-- Suffix -->
              <div class="flex flex-col gap-0.5 lg:row-start-3 lg:col-start-4">
                <Label for="suffix" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Suffix
                </Label>
                <Input id="suffix" type="text" maxlength="5" :model-value="form.suffix" :disabled="!form.hasSuffix"
                  @input="onInput($event, 'suffix', cleanSuffix, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="eg., Jr., Sr., III" />
                <label class="flex cursor-pointer items-center gap-1.5 font-serif text-[11px] text-gray-700">
                  <input type="checkbox" v-model="form.hasSuffix" class="h-3 w-3 cursor-pointer" />
                  I have a suffix
                </label>
                <p v-if="errors.suffix" class="text-[11px] text-red-900">{{ errors.suffix }}</p>
              </div>

              <!-- Birthdate -->
              <div class="flex flex-col gap-0.5 lg:row-start-4 lg:col-start-1">
                <Label for="birthdate" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Birthdate
                </Label>
                <Popover>
                  <PopoverTrigger as-child>
                    <Button id="birthdate" type="button" variant="ghost"
                      :class="cn('h-7 w-full justify-start rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-left text-xs font-normal hover:bg-gray-300', !birthdate && 'text-muted-foreground')">
                      <CalendarIcon class="mr-1.5 h-3.5 w-3.5" />
                      {{ birthdate ? df.format(birthdate.toDate(getLocalTimeZone())) : 'mm/dd/yyyy' }}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent class="w-auto p-0">
                    <Calendar v-model="birthdate" :initial-focus="true" :default-placeholder="defaultPlaceholder"
                      :max-value="maxDate" layout="month-and-year" />
                  </PopoverContent>
                </Popover>
                <p v-if="errors.birthdate" class="text-[11px] text-red-900">{{ errors.birthdate }}</p>
              </div>

              <!-- Age (auto from birthdate) -->
              <div class="flex flex-col gap-0.5 lg:row-start-4 lg:col-start-2">
                <Label for="age" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Age
                </Label>
                <input id="age" type="text" readonly tabindex="-1" :value="form.age"
                  class="h-7 w-full cursor-default rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Auto-filled from birthdate" />
              </div>

              <!-- Sex -->
              <div class="flex flex-col gap-0.5 lg:row-start-4 lg:col-start-3">
                <span id="sex" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Sex
                </span>
                <div class="flex h-7 flex-row items-center gap-4 text-xs sm:justify-center">
                  <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                    <input type="radio" name="sex" value="Male" v-model="form.sex" class="h-3.5 w-3.5 cursor-pointer" />
                    Male
                  </label>
                  <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                    <input type="radio" name="sex" value="Female" v-model="form.sex"
                      class="h-3.5 w-3.5 cursor-pointer" />
                    Female
                  </label>
                </div>
                <p v-if="errors.sex" class="text-[11px] text-red-900">{{ errors.sex }}</p>
              </div>

              <!-- Religion -->
              <div class="flex flex-col gap-0.5 lg:row-start-4 lg:col-start-4">
                <Label for="religion" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Religion
                </Label>
                <Select v-model="religion">
                  <SelectTrigger id="religion"
                    class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs">
                    <SelectValue placeholder="Select a Religion" />
                  </SelectTrigger>
                  <SelectContent class="font-serif text-xs">
                    <SelectItem v-for="r in religions" :key="r" :value="r">{{ r }}</SelectItem>
                  </SelectContent>
                </Select>
                <p v-if="errors.religion" class="text-[11px] text-red-900">{{ errors.religion }}</p>
              </div>

              <!-- IP Community -->
              <div class="flex flex-col gap-0.5 sm:col-span-2 lg:row-start-5 lg:col-start-1 lg:col-span-3">
                <span id="isIP" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Belonging to any Indigenous People (IP) Community/Indigenous
                  Cultural Community?
                </span>
                <div class="flex flex-col gap-1.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <div class="flex gap-3">
                    <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                      <input type="radio" name="ip" value="No" v-model="form.isIP" class="h-3.5 w-3.5 cursor-pointer" />
                      No
                    </label>
                    <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                      <input type="radio" name="ip" value="Yes" v-model="form.isIP"
                        class="h-3.5 w-3.5 cursor-pointer" />
                      Yes
                    </label>
                  </div>
                  <label
                    class="flex flex-col gap-1 font-serif font-normal text-black sm:flex-row sm:items-center sm:gap-2">
                    If yes, please specify:
                    <input id="ipSpecify" type="text" maxlength="50" :value="form.ipSpecify"
                      :disabled="form.isIP === 'No'" @input="onInput($event, 'ipSpecify', cleanName, toUpper)"
                      class="h-6 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-0.5 text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-52"
                      placeholder="e.g., Igorot, Lumad, Mangyan." />
                  </label>
                </div>
                <p v-if="errors.isIP" class="text-[11px] text-red-900">{{ errors.isIP }}</p>
                <p v-if="errors.ipSpecify" class="text-[11px] text-red-900">{{ errors.ipSpecify }}</p>
              </div>

              <!-- PWD -->
              <div class="flex flex-col gap-0.5 sm:col-span-2 lg:row-start-6 lg:col-start-1 lg:col-span-3">
                <span id="isPWD" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Is the learner a person with disability (PWD)?
                </span>
                <div class="flex flex-col gap-1.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <div class="flex gap-3">
                    <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                      <input type="radio" name="pwd" value="No" v-model="form.isPWD"
                        class="h-3.5 w-3.5 cursor-pointer" />
                      No
                    </label>
                    <label class="flex cursor-pointer items-center gap-1.5 font-serif text-gray-700">
                      <input type="radio" name="pwd" value="Yes" v-model="form.isPWD"
                        class="h-3.5 w-3.5 cursor-pointer" />
                      Yes
                    </label>
                  </div>
                  <label
                    class="flex flex-col gap-1 font-serif font-normal text-black sm:flex-row sm:items-center sm:gap-2">
                    If yes, please specify:
                    <input id="pwdSpecify" type="text" maxlength="100" :value="form.pwdSpecify"
                      :disabled="form.isPWD === 'No'" @input="onInput($event, 'pwdSpecify', cleanText)"
                      class="h-6 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-0.5 text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-52"
                      placeholder="e.g., Visual Impairment (if applicable)" />
                  </label>
                </div>
                <p v-if="errors.isPWD" class="text-[11px] text-red-900">{{ errors.isPWD }}</p>
                <p v-if="errors.pwdSpecify" class="text-[11px] text-red-900">{{ errors.pwdSpecify }}</p>
              </div>

              <!-- Current Address -->
              <div class="flex flex-col gap-0.5 col-span-full lg:row-start-7">
                <Label for="address" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Current Address
                </Label>
                <input id="address" type="text" maxlength="150" :value="form.address"
                  @input="onInput($event, 'address', cleanText)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter current address" />
                <p v-if="errors.address" class="text-[11px] text-red-900">{{ errors.address }}</p>
              </div>

              <!-- Father's Name -->
              <div class="flex flex-col gap-0.5 lg:row-start-8 lg:col-start-1">
                <Label for="fathersName" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Father's Name
                </Label>
                <input id="fathersName" type="text" maxlength="100" :value="form.fathersName"
                  @input="onInput($event, 'fathersName', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter father's full name" />
                <p v-if="errors.fathersName" class="text-[11px] text-red-900">{{ errors.fathersName }}</p>
              </div>

              <!-- Mother's Maiden Name -->
              <div class="flex flex-col gap-0.5 lg:row-start-8 lg:col-start-2">
                <Label for="mothersMaiden" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Mother's Maiden Name
                </Label>
                <input id="mothersMaiden" type="text" maxlength="100" :value="form.mothersMaiden"
                  @input="onInput($event, 'mothersMaiden', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter mother's maiden name" />
                <p v-if="errors.mothersMaiden" class="text-[11px] text-red-900">{{ errors.mothersMaiden }}</p>
              </div>

              <!-- Legal Guardian -->
              <div class="flex flex-col gap-0.5 lg:row-start-8 lg:col-start-3">
                <Label for="legalGuardian" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Legal Guardian's Name
                </Label>
                <input id="legalGuardian" type="text" maxlength="100" :value="form.legalGuardian"
                  @input="onInput($event, 'legalGuardian', cleanName, toUpper)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="Enter legal guardian's name" />
                <p v-if="errors.legalGuardian" class="text-[11px] text-red-900">{{ errors.legalGuardian }}</p>
              </div>

              <!-- Contact Number -->
              <div class="flex flex-col gap-0.5 lg:row-start-8 lg:col-start-4">
                <Label for="contactNum" class="flex min-h-4 items-center text-xs font-bold text-blue-950">
                  <span class="text-red-600">*</span>Contact Number
                </Label>
                <input id="contactNum" type="tel" inputmode="numeric" maxlength="13" :value="form.contactNum"
                  @input="onInput($event, 'contactNum', cleanContact)"
                  class="h-7 w-full rounded-md border border-gray-500 bg-gray-100 px-2 py-1 text-xs"
                  placeholder="09XX-XXX-XXXX" />
                <p v-if="errors.contactNum" class="text-[11px] text-red-900">{{ errors.contactNum }}</p>
              </div>

              <hr class="col-span-full border-black lg:row-start-9" />
            </form>

            <label for="certify" class="mt-1 flex cursor-pointer items-start gap-2">
              <input id="certify" type="checkbox" v-model="agreed" class="mt-0.5 h-3 w-3 shrink-0 cursor-pointer" />
              <span class="font-serif text-[11px] font-normal text-black">
                I hereby certify that the information above given are true and correct to the best of my knowledge and I
                allow the Department of Education to use my child's details for the early registration data collection.
                The information herein shall be treated as confidential in compliance with Data Privacy act of 2012
              </span>
            </label>
          </div>
        </CardContent>
      </CardHeader>
    </Card>

    <div class="mt-2 flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      <button type="button" @click="router.push('/profileverification')"
        class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 sm:w-28">
        Previous
      </button>

      <button type="button" @click="proceed" :disabled="!agreed"
        class="w-full cursor-pointer rounded-lg bg-white/80 px-4 py-1 font-serif text-sm font-semibold text-blue-950 hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white/80 sm:w-36">
        Verify Profile
      </button>
    </div>
  </div>
</template>


<script setup lang="ts">
import { useRouter } from 'vue-router'
import { reactive, watch, ref } from 'vue'
import {
  capitalizeWords, cleanName, cleanSuffix, cleanContact, cleanDigits, cleanInputEvent,
} from '@/utils/inputCleaners'
import { isValidContact, isValidLRN } from '@/utils/validators'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DateFormatter, getLocalTimeZone, today, type DateValue } from '@internationalized/date'
import { CalendarIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getIncomingSchoolYear } from '@/utils/schoolYear'

const router = useRouter()

const birthdate = ref<DateValue>()
const maxDate = today(getLocalTimeZone())
const df = new DateFormatter('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
const defaultPlaceholder = today(getLocalTimeZone()).subtract({ years: 16 })

const agreed = ref(false)
const toLower = (v: string) => v.toLowerCase()
const toUpper = (v: string) => v.toUpperCase()

const religion = ref('')

const religions = [
  'Roman Catholic',
  'Islam',
  'Iglesia ni Cristo',
  'Born Again Christian',
  'Evangelical Christian',
  'Aglipayan (Philippine Independent Church)',
  'Seventh-day Adventist',
  'Baptist',
  "Jehovah's Witness",
  'Latter-day Saints (Mormon)',
  'United Church of Christ in the Philippines',
  'Methodist',
  'Buddhism',
  'Hinduism',
  'None',
  'Others',
]

const form = reactive({
  schoolYear: getIncomingSchoolYear(),
  gradeLevel: '',
  lrn: '',
  lastName: '',
  firstName: '',
  middleName: '',
  noMiddle: false,
  suffix: '',
  hasSuffix: false,
  age: '',
  sex: '',
  isIP: '',
  ipSpecify: '',
  isPWD: '',
  pwdSpecify: '',
  address: '',
  fathersName: '',
  mothersMaiden: '',
  legalGuardian: '',
  contactNum: '',
})

const errors = reactive<Record<string, string>>({})

type TextField = Exclude<keyof typeof form, 'noMiddle' | 'hasSuffix'>

function onInput(e: Event, field: TextField, clean: (v: string) => string, format?: (v: string) => string) {
  form[field] = cleanInputEvent(e, clean, format)
  errors[field] = ''
}


const cleanText = (v: string) => v.replace(/^\s+/, '').replace(/\s{2,}/g, ' ')

// Disable + clear fields when turned off
watch(() => form.noMiddle, (on) => { if (on) { form.middleName = ''; errors.middleName = '' } })
watch(() => form.hasSuffix, (on) => { if (!on) { form.suffix = ''; errors.suffix = '' } })
watch(() => form.isIP, (v) => {
  errors.isIP = ''
  if (v === 'No') { form.ipSpecify = ''; errors.ipSpecify = '' }
})
watch(() => form.isPWD, (v) => {
  errors.isPWD = ''
  if (v === 'No') { form.pwdSpecify = ''; errors.pwdSpecify = '' }
})
watch(() => form.sex, () => { errors.sex = '' })
watch(religion, () => { errors.religion = '' })

// Age fills in from Birthdate
watch(birthdate, (b) => {
  errors.birthdate = ''
  if (!b) { form.age = ''; return }
  const t = today(getLocalTimeZone())
  let age = t.year - b.year
  if (t.month < b.month || (t.month === b.month && t.day < b.day)) age--
  form.age = String(age)
})

function validate(): boolean {
  errors.schoolYears = /^\d{4}-\d{4}$/.test(form.schoolYear) ? '' : 'Use the format 2027-2028'
  errors.gradeLevel = ['11', '12'].includes(form.gradeLevel) ? '' : 'Enter 11 or 12'
  errors.lrn = !form.lrn || isValidLRN(form.lrn) ? '' : 'LRN must be 12 digits'

  errors.lastName = form.lastName.trim() ? '' : 'Enter last name'
  errors.firstName = form.firstName.trim() ? '' : 'Enter first name'
  errors.middleName = form.noMiddle || form.middleName.trim() ? '' : 'Enter middle name or tick the box'
  errors.suffix = !form.hasSuffix || form.suffix.trim() ? '' : 'Enter suffix or untick the box'

  errors.birthdate = birthdate.value ? '' : 'Select your birthdate'
  errors.sex = form.sex ? '' : 'Select sex'
  errors.religion = religion.value ? '' : 'Select a religion'

  errors.isIP = form.isIP ? '' : 'Select Yes or No'
  errors.ipSpecify = form.isIP === 'Yes' && !form.ipSpecify.trim() ? 'Please specify' : ''
  errors.isPWD = form.isPWD ? '' : 'Select Yes or No'
  errors.pwdSpecify = form.isPWD === 'Yes' && !form.pwdSpecify.trim() ? 'Please specify' : ''

  errors.address = form.address.trim() ? '' : 'Enter current address'
  errors.fathersName = form.fathersName.trim() ? '' : "Enter father's name"
  errors.mothersMaiden = form.mothersMaiden.trim() ? '' : "Enter mother's maiden name"
  errors.legalGuardian = form.legalGuardian.trim() ? '' : "Enter legal guardian's name"
  errors.contactNum = isValidContact(form.contactNum) ? '' : 'Use the format 09XX-XXX-XXXX'

  const first = Object.keys(errors).find((k) => errors[k])
  if (first) {
    document.getElementById(first)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return false
  }
  return true
}


function proceed() {
  if (!agreed.value) return   // backup check, in case the button is enabled through dev tools
  if (!validate()) return
}
</script>