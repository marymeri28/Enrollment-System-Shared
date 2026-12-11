<template>
  <div class="relative z-10 mx-auto w-full max-w-2xl px-3 pb-4 sm:px-4">

    <template v-if="step === 'upload'">
      <Card class="mt-2 w-full rounded-lg border border-white/60 bg-blue-200 p-2 shadow-lg backdrop-blur-md">
        <CardHeader class="px-2 py-2">
          <CardTitle class="font-serif text-lg font-bold sm:text-xl">Document Submission</CardTitle>
          <CardDescription class="font-serif text-[11px] text-black sm:text-xs">
            Upload a clear image of each required document. Image name must be Lastname,FirstName-Date (jpg, webp or
            png).
          </CardDescription>
        </CardHeader>

        <CardContent class="px-2 pb-2 font-serif">
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <FileUpload v-for="doc in documents" :key="doc.id" :id="doc.id" :label="doc.label"
              v-model="files[doc.id]" />
          </div>
        </CardContent>
      </Card>

      <p v-if="error" class="mt-2 text-xs text-red-300">{{ error }}</p>
      <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <button type="button" @click="router.push('/profileentry')"
          class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 sm:w-28">
          Back
        </button>

        <button type="button" :disabled="!allUploaded || sending" @click="submit"
          class="w-full cursor-pointer rounded-lg bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 enabled:hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-28">
          Submit
        </button>
      </div>
    </template>

    <Card v-else class="mt-2 w-full rounded-lg border border-white/60 bg-blue-100 p-4">
      <CardHeader class="px-2 py-2">
        <CardTitle class="font-serif pb-2 text-2xl">Final Instruction
          <hr class="mb-1 shrink-0 border-black" />
          <CardDescription></CardDescription>
        </CardTitle>
      </CardHeader>

      <CardContent class="px-2 pb-2">
        <button type="button" @click="goHome"
          class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 sm:w-28">
          Home
        </button>

      </CardContent>

    </Card>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import FileUpload from '@/components/ui/FileUpload.vue'
import { useEnrollmentStore } from '@/stores/enrollment'

const USE_MOCK = true // set to false when the backend is ready

const router = useRouter()
const store = useEnrollmentStore()
const step = ref<'upload' | 'done'>('upload')
const sending = ref(false)
const error = ref('')

const byGrade: Record<string, { id: string; label: string }[]> = {
  '11': [
    { id: 'psa', label: 'PSA Birth Certificate' },
    { id: 'sf9', label: "Learner's Report Card (SF 9)" },
    { id: 'photo', label: '2×2 Photo' },
    { id: 'goodMoral', label: 'Certificate of Good Moral Character' },
  ],
  '12': [
    { id: 'sf9', label: 'Original SF9 (Report Card)' },
    { id: 'confirmationSlip', label: 'Enrollment Confirmation Slip' },
  ],
}
const documents = byGrade[store.form.gradeLevel] ?? byGrade['11']!

const files = reactive<Record<string, File | null>>(
  Object.fromEntries(documents.map((d) => [d.id, null])),
)
const allUploaded = computed(() => documents.every((d) => files[d.id]))

async function submit() {
  if (!allUploaded.value || sending.value) return
  sending.value = true
  error.value = ''
  try {
    if (!USE_MOCK) {
      const body = new FormData()
      body.append('data', JSON.stringify(store.form))
      for (const [id, file] of Object.entries(files)) if (file) body.append(id, file)
      const res = await fetch('/api/enrollment', { method: 'POST', body })
      if (!res.ok) throw new Error('Request failed')
    }
    sessionStorage.removeItem('enrollment')
    sessionStorage.removeItem('verified')
    sessionStorage.removeItem('profileDone')
    step.value = 'done'
  } catch {
    error.value = 'Submission failed. Please try again.'
  } finally {
    sending.value = false
  }
}

function goHome() {
  window.location.href = '/' // reloads, so the form is emptied
}
</script>