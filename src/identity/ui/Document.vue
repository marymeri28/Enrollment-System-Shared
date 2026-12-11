<template>
  <div class="relative z-10 mx-auto w-full max-w-2xl px-3 pb-4 sm:px-4">
    <Card class="mt-2 w-full rounded-lg border border-white/60 bg-blue-200 p-2 shadow-lg backdrop-blur-md">
      <CardHeader class="px-2 py-2">
        <CardTitle class="font-serif text-lg font-bold sm:text-xl">Document Submission</CardTitle>
        <CardDescription class="font-serif text-[11px] text-black sm:text-xs">
          Upload a clear image of each required document (JPG, PNG or WEBP, under 5 MB).
        </CardDescription>
      </CardHeader>

      <CardContent class="px-2 pb-2 font-serif">
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <FileUpload v-for="doc in documents" :key="doc.id" :id="doc.id" :label="doc.label"
            v-model="files[doc.id]" />
        </div>
      </CardContent>
    </Card>

    <p v-if="errorMsg" class="mt-2 text-center font-serif text-xs font-semibold text-red-900">
      {{ errorMsg }}
    </p>

    <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      <button type="button" :disabled="submitting" @click="router.push('/profileentry')"
        class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-28">
        Back
      </button>

      <button type="button" :disabled="!allUploaded || submitting" @click="submit"
        class="w-full cursor-pointer rounded-lg bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 enabled:hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-28">
        {{ submitting ? 'Uploading...' : 'Submit' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import FileUpload from '@/components/ui/FileUpload.vue'
import { useAuthStore } from '@/identity/application/authStore'
import { useEnrollmentStore } from '@/stores/enrollment'

const router = useRouter()
const auth = useAuthStore()
const store = useEnrollmentStore()
const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`

// The ids must match docKeys in the backend
const documents = [
  { id: 'psa', label: 'PSA Birth Certificate' },
  { id: 'sf9', label: "Learner's Report Card (SF 9)" },
  { id: 'photo', label: '2×2 Photo' },
  { id: 'good_moral', label: 'Certificate of Good Moral Character' },
]

const files = reactive<Record<string, File | null>>({
  psa: null,
  sf9: null,
  photo: null,
  good_moral: null,
})

const submitting = ref(false)
const errorMsg = ref('')

const allUploaded = computed(() => documents.every((d) => files[d.id]))

onMounted(() => {
  if (!store.form.email) router.replace('/register')
})

async function request(path: string, options: RequestInit) {
  const res = await fetch(`${API_URL}/api/${path}`, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed.')
  return data
}

// Creates the account once. A retry after a failed upload reuses it.
async function ensureAccount() {
  const email = store.form.email.trim()
  const current = auth.user as any
  if (current?.email === email && current.learnersId) return current

  const f = store.form
  const name = [f.firstName, f.middleName, f.lastName, f.suffix]
    .map((v: string) => v.trim())
    .filter(Boolean)
    .join(' ')

  const data = await request('auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: 'student',
      email,
      name,
      firstName: f.firstName.trim(),
      middleName: f.noMiddle ? null : f.middleName.trim(),
      lastName: f.lastName.trim(),
      suffix: f.hasSuffix ? f.suffix.trim() : null,
      lrn: f.lrn || undefined,
      grade: Number(f.gradeLevel),
      strand: f.strand || 'STEM',
      schoolYear: f.schoolYear,
      learnerStatus: f.status || 'new',
      contact: f.contactNum,
      mothersName: f.mothersMaiden.trim(),
      fathersName: f.fathersName.trim(),
      legalGuardian: f.legalGuardian.trim(),
    }),
  })

  const user = { ...data.user, token: data.token }
  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(data.user))
  auth.user = user
  return user
}

async function saveProfile(user: any) {
  const f = store.form
  await request(`students/${user.learnersId}/profile-entry`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
    body: JSON.stringify({
      lrn: f.lrn,
      birthdate: f.birthdate,
      sex: f.sex,
      religion: f.religion,
      isIndigenous: f.isIP === 'Yes',
      indigenousType: f.ipSpecify,
      isPwd: f.isPWD === 'Yes',
      pwdDetails: f.pwdSpecify,
      street: f.address,
    }),
  })
}

async function submit() {
  if (!allUploaded.value || submitting.value) return
  submitting.value = true
  errorMsg.value = ''
  try {
    const user = await ensureAccount()
    await saveProfile(user)

    const fd = new FormData()
    for (const d of documents) fd.append(d.id, files[d.id]!)
    await request(`students/${user.learnersId}/upload-docs`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${user.token}` },
      body: fd,
    })

    // Clear the answers so the next applicant starts empty
    const data = store.form as Record<string, string | boolean>
    for (const key of Object.keys(data)) {
      if (key !== 'schoolYear') data[key] = typeof data[key] === 'boolean' ? false : ''
    }
    router.push(`/students/${user.learnersId}`)
  } catch (err: any) {
    errorMsg.value = err.message || 'Network error. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>