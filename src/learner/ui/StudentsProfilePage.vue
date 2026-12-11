<script setup lang="ts">
import { capitalize, computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, CheckCircle2, IdCard, Mail } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuthStore } from '@/identity/application/authStore'
import { type DocType } from '@/enrollment/domain/Enrollment'
import { DOC_ITEMS } from '../domain/Student'
import Select from '@/components/ui/select/Select.vue'
import { formatStatus } from '@/utils/formatStatus'

const route = useRoute()
const auth = useAuthStore()
const API_URL =
  import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`

const loading = ref(true)
const message = ref('')
const student = ref<any>(null)
const matchingSections = ref<{ id: number; name: string; taken: number; capacity: number }[]>([])

onMounted(loadProfile)

async function loadProfile() {
  if (!auth.user?.token) return
  loading.value = true
  try {
    const res = await fetch(`${API_URL}/api/students/${route.params.id}`, {
      headers: { Authorization: `Bearer ${auth.user.token}` },
    })
    if (res.ok) {
      const data = await res.json()
      student.value = data.student ?? data.enrollee
      matchingSections.value = data.sections ?? []
    }
  } finally {
    loading.value = false
  }
}

const fullName = computed(() => {
  const s = student.value
  if (!s) return ''
  if (s.lastName || s.firstName) {
    return [s.firstName, s.middleName, s.lastName, s.suffix].filter(Boolean).join(' ')
  }
  return s.name ?? 'Student'
})

const initials = computed(
  () =>
    fullName.value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n: string) => n[0]?.toUpperCase())
      .join('') || 'ST'
)

const gradeLevel = computed(() => student.value?.gradeLevel ?? student.value?.grade ?? 11)
const strandLevel = computed(() => student.value?.strandCode ?? student.value?.strand ?? '—')
const strandType = computed(() => student.value?.strandType ?? 'Academic')

const lacking = computed(() =>
  student.value ? DOC_ITEMS.filter((d) => !student.value.docs?.[d.key]) : []
)
const submittedCount = computed(() => DOC_ITEMS.length - lacking.value.length)
const percent = computed(() => Math.round((submittedCount.value / DOC_ITEMS.length) * 100))

async function onTick(doc: DocType, event: Event) {
  if (!student.value || auth.role !== 'admin') return
  const value = (event.target as HTMLInputElement).checked
  const res = await fetch(`${API_URL}/api/students/${student.value.id}/docs`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.user?.token}`,
    },
    body: JSON.stringify({ doc, value }),
  })
  if (res.ok) student.value.docs[doc] = value
}

const selectedSection = ref('')
const processing = ref(false)
const actionError = ref('')

const eligibleSections = computed(() =>
  matchingSections.value.filter(
    (s: any) =>
      Number(s.grade) === Number(gradeLevel.value) &&
      String(s.strand).toUpperCase() === String(strandLevel.value.toUpperCase())
  )
)

async function runAction(path: string, body?: object) {
  processing.value = true
  actionError.value = ''
  message.value = ''

  try {
    const res = await fetch(`${API_URL}/api/students/${student.value.id}/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.user?.token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    const data = await res.json()
    if (!res.ok) {
      actionError.value = data.message || 'Request failed'
      return null
    }
    await loadProfile()
    return data
  } catch (err: any) {
    actionError.value = err.message || 'Network error'
    return null
  } finally {
    processing.value = false
  }
}

async function approveEnrollmentForm() {
  const data = await runAction('approve-form')
  if (!data) return
  message.value = data.emailSent
    ? 'Approved! Enrollment form link sent to the student.'
    : `Approved, but the email failed. Send this link: ${data.formLink}`
}

async function assignSectionAndEmailPassword() {
  const data = await runAction('assign', { sectionId: Number(selectedSection.value) })
  if (!data) return
  selectedSection.value = ''
  message.value = data.emailSent
    ? 'Enrolled! Portal credentials emailed to the studens'
    : 'Enrolled!, but the email failed. Password: ${data.generatedPassword}'
}
</script>

<template>
  <div class="w-full space-y-5 p-4 sm:p-6">
    <div v-if="auth.role !== 'student'">
      <Button as-child variant="ghost" size="sm" class="-ml-2 text-muted-foreground hover:text-foreground">
        <RouterLink to="/students">
          <ArrowLeft class="mr-1.5 size-4" />
          Back to Students
        </RouterLink>
      </Button>
    </div>

    <p v-if="loading" class="py-12 text-center text-sm text-muted-foreground">
      Loading learner record...
    </p>

    <Card v-else-if="!student" class="max-w-lg">
      <CardContent class="py-12 text-center text-muted-foreground">
        Student record not found.
      </CardContent>
    </Card>

    <div v-else class="space-y-6">
      <!-- Top Profile Header -->
      <div class="flex flex-row items-center gap-4 sm:gap-5">
        <div
          class="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-sm sm:size-24 sm:text-3xl">
          {{ initials }}
        </div>

        <div class="space-y-1">
          <div class="flex items-center gap-2.5">
            <h1 class="whitespace-nowrap text-2xl font-bold tracking-tight sm:text-3xl">{{ fullName }}</h1>
            <Badge variant="outline">
              {{ formatStatus(student.status) }}
            </Badge>

          </div>

          <div class="space-y-0.5 text-xs text-muted-foreground sm:text-sm">
            <p class="flex items-center gap-1.5">
              <IdCard class="size-4 shrink-0" />
              <span>LRN: <strong class="font-mono font-medium text-foreground">{{ student.lrn || 'Not assigned'
              }}</strong></span>
            </p>
            <p class="flex items-center gap-1.5">
              <Mail class="size-4 shrink-0" />
              <span>Email: <strong class="font-medium text-foreground">{{ student.email || 'Not assigned'
              }}</strong></span>
            </p>
          </div>
        </div>
      </div>

      <!-- Feedback Alert -->
      <div v-if="message"
        class="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
        <CheckCircle2 class="size-4 shrink-0" />
        <span>{{ message }}</span>
      </div>

      <p v-if="actionError" class="text-sm text-destructive">
        {{ actionError }}
      </p>

      <Button v-if="auth.role === 'admin' && student.status === 'pending'" :disabled="processing"
        @click="approveEnrollmentForm">
        Approve & Send Form
      </Button>

      <div v-if="auth.role === 'admin' && student.status === 'submitted'" class="flex gap-2">
        <Select v-model="selectedSection" class="rounded-md border bg-background px-3 text-sm">
          <option value="" disabled>Select Section</option>
          <option v-for="s in eligibleSections" :key="s.id" :value="s.id" :disabled="s.taken >= s.capacity">
            {{ s.name }} {{ s.taken }} {{ s.capacity }}
          </option>
        </Select>
        <Button :disabled="processing || !selectedSection" @click="assignSectionAndEmailPassword">
          Enroll & Email Password
        </Button>
      </div>


      <!-- Tabs Bar -->
      <Tabs default-value="learner" class="w-full space-y-4">
        <TabsList class="overflow-visible">
          <TabsTrigger value="learner" class="cursor-pointer">
            Learner Info
          </TabsTrigger>

          <TabsTrigger value="address" class="cursor-pointer">
            Address & Family
          </TabsTrigger>

          <TabsTrigger value="strand" class="cursor-pointer">
            Strand & Electives
          </TabsTrigger>

          <!-- Documents Tab with Red Dot + Hover Tooltip for Missing Documents -->
          <TabsTrigger value="documents" class="group relative cursor-pointer gap-2">
            <span>Documents</span>

            <!-- Red Dot (Visible only when there are missing documents) -->
            <span v-if="lacking.length > 0" class="relative flex size-2">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-75" />
              <span class="relative inline-flex size-2 rounded-full bg-destructive" />
            </span>

            <!-- Hover Popover Card (Shows missing documents without clicking) -->
            <div v-if="lacking.length > 0"
              class="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-60 -translate-x-1/2 rounded-xl border bg-popover p-3 text-left text-xs text-popover-foreground opacity-0 shadow-lg transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100">
              <p class="mb-1.5 font-semibold text-destructive">
                Missing Documents ({{ lacking.length }}):
              </p>
              <ul class="space-y-1 text-muted-foreground">
                <li v-for="doc in lacking" :key="doc.key" class="flex items-center gap-1.5">
                  <span class="size-1.5 shrink-0 rounded-full bg-destructive" />
                  <span class="font-medium text-foreground">{{ doc.label }}</span>
                </li>
              </ul>
            </div>
          </TabsTrigger>
        </TabsList>


        <!-- TAB 1: Learner Info -->
        <TabsContent value="learner">
          <Card class="shadow-xs">
            <CardHeader>
              <CardTitle class="text-base">Learner Information</CardTitle>
              <CardDescription>
                Contains the student's personal information, contact, enrollment, and academic details required for
                official school records and support.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl class="grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                <div>
                  <dt class="text-muted-foreground">Grade Level</dt>
                  <dd class="font-medium">Grade {{ gradeLevel }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Learner Reference No.</dt>
                  <dd class="font-mono font-medium">{{ student.lrn || 'Not applicable / Pending' }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Birth Certificate No.</dt>
                  <dd class="font-mono font-medium">{{ student.birthCertificateNo || '--' }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Sex</dt>
                  <dd class="font-medium">{{ student.sex || '--' }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Place of Birth</dt>
                  <dd class="font-medium">{{ student.placeOfBirth || '--' }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Religion</dt>
                  <dd class="font-medium">{{ student.religionName || '--' }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Indigenous People</dt>
                  <dd class="font-medium">
                    {{ student.isIndigenous ? `Yes (${student.indigenousTypeName || student.indigenousTypeOthers ||
                      'Specified'})` : 'No' }}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">4Ps Beneficiary</dt>
                  <dd class="font-medium">
                    {{ student.is4PsBeneficiary ? `Yes · Household ID: ${student.fourPsHouseholdIdNumber || '—'}` : 'No'
                    }}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </TabsContent>

        <!-- TAB 2: Address & Family (Renders your AddressTab.vue component) -->
        <TabsContent value="address">
          <AddressTab :student-id="student.id" :initial-addresses="student.addresses"
            :initial-guardians="student.guardians" @saved="loadProfile" />
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardContent class="space-y-3 pt-6 text-sm">
              <label v-for="d in DOC_ITEMS" :key="d.key" class="flex items-center gap-2">
                <input type="checkbox" :checked="student.docs?.[d.key]" :disabled="auth.role !== 'admin'"
                  @change="onTick(d.key as DocType, $event)" />
                {{ d.label }}
              </label>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>