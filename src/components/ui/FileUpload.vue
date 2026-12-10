<template>
  <div class="flex w-full flex-col gap-1">
    <Label :for="id" class="flex min-h-4 items-center text-xs font-bold text-blue-950 sm:text-sm">
      <span v-if="required" class="text-red-600">*</span>{{ label }}
    </Label>

    <div role="button" tabindex="0" @click="openPicker" @keydown.enter.prevent="openPicker"
      class="relative flex h-16 w-full cursor-pointer items-stretch gap-2 rounded-lg border border-gray-800 bg-white p-1 hover:bg-gray-50"
      :class="status === 'uploading' && 'cursor-wait'">

      <div class="flex aspect-square h-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-300">
        <img v-if="preview" :src="preview" alt="Preview" class="h-full w-full object-cover" />
        <ImageIcon v-else class="h-5 w-5 text-gray-600" />
      </div>

      <div v-if="!photo" class="flex flex-1 items-center pr-2 text-xs text-gray-800">
        Upload an image not exceeding {{ maxMb }}mb
      </div>

      <div v-else class="flex min-w-0 flex-1 flex-col justify-between py-1 pr-2">
        <p class="truncate pr-5 text-xs text-gray-900">{{ photo.name }}</p>

        <div v-if="status === 'uploading'" class="flex items-center gap-2">
          <div class="h-1 flex-1 overflow-hidden rounded-full bg-gray-200">
            <div class="h-full rounded-full bg-blue-950 transition-all duration-150"
              :style="{ width: progress + '%' }"></div>
          </div>
          <span class="w-8 text-right text-[10px] text-gray-700">{{ progress }}%</span>
        </div>

        <p v-else-if="status === 'success' && uploadedAt" class="text-right text-xs text-gray-900">
          {{ formatDate(uploadedAt) }} {{ formatSize(photo.size) }}
        </p>

        <p v-else-if="status === 'error'" class="text-right text-[11px] text-red-900">Upload failed</p>
      </div>

      <button v-if="photo" type="button" @click.stop="removePhoto" aria-label="Remove image"
        class="absolute right-1 top-1 cursor-pointer rounded p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-800">
        <X class="h-3.5 w-3.5" />
      </button>
    </div>

    <input ref="fileInput" :id="id" type="file" accept="image/jpeg,image/png,image/webp" class="hidden"
      @change="onFileChange" />

    <p v-if="photoError" class="text-[11px] text-red-900">{{ photoError }}</p>
  </div>
</template>

<script setup lang="ts">
import { ImageIcon, X } from '@lucide/vue'
import { Label } from '@/components/ui/label'
import { useFileUpload } from '@/composables/useFileUpload'
import { formatSize, formatDate } from '@/utils/formatters'

const props = withDefaults(defineProps<{
  id: string
  label: string
  required?: boolean
  maxMb?: number
  uploadUrl?: string
}>(), { required: true, maxMb: 8, uploadUrl: '' })

const model = defineModel<File | null>({ default: null })

const {
  fileInput, photo, preview, uploadedAt, progress, status, photoError, maxMb,
  openPicker, onFileChange, removePhoto,
} = useFileUpload({
  fieldName: props.id,
  maxMb: props.maxMb,
  uploadUrl: props.uploadUrl,
  onSuccess: (file) => (model.value = file),
  onRemove: () => (model.value = null),
})
</script>