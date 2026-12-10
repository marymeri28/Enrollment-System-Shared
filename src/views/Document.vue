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

      <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <button type="button" @click="router.push('/profileentry')"
          class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 sm:w-28">
          Back
        </button>

        <button type="button" :disabled="!allUploaded" @click="submit"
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
        <button type="button" @click="router.push('/')"  class="w-full cursor-pointer rounded-lg border bg-white/80 px-3 py-1 font-serif text-xs font-semibold text-blue-950 hover:bg-gray-400 sm:w-28">
          Home
        </button>

      </CardContent>

    </Card>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref } from 'vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import FileUpload from '@/components/ui/FileUpload.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const step = ref<'upload' | 'done'>('upload')

function submit() {
  if (!allUploaded.value) return
  // later: send `files` to your backend here
  step.value = 'done'
}

const documents = [
  { id: 'psa', label: 'PSA Birth Certificate' },
  { id: 'sf9', label: "Learner's Report Card (SF 9)" },
  { id: 'photo', label: '2×2 Photo' },
  { id: 'goodMoral', label: 'Certificate of Good Moral Character' },
]

const files = reactive<Record<string, File | null>>({
  psa: null,
  sf9: null,
  photo: null,
  goodMoral: null,
})

const allUploaded = computed(() => documents.every((d) => files[d.id]))
</script>