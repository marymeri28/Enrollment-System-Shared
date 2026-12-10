import { ref, onBeforeUnmount } from 'vue'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

export function useFileUpload(options: {
  fieldName: string
  maxMb?: number
  uploadUrl?: string
  onSuccess?: (file: File) => void
  onRemove?: () => void
}) {
  const maxMb = options.maxMb ?? 8

  const fileInput = ref<HTMLInputElement | null>(null)
  const photo = ref<File | null>(null)
  const preview = ref('')
  const uploadedAt = ref<Date | null>(null)
  const progress = ref(0)
  const status = ref<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const photoError = ref('')

  let xhr: XMLHttpRequest | null = null
  let fakeTimer: ReturnType<typeof setInterval> | null = null

  function openPicker() {
    if (status.value !== 'uploading') fileInput.value?.click()
  }

  function onFileChange(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0] ?? null
    input.value = ''
    if (!file) return

    if (!ALLOWED.includes(file.type)) {
      photoError.value = 'Invalid file type. Please select a JPG, PNG, or WEBP image.'
      return
    }
    if (file.size > maxMb * 1024 * 1024) {
      photoError.value = `File size exceeds ${maxMb} MB. Please select a smaller file.`
      return
    }

    removePhoto()
    photo.value = file
    preview.value = URL.createObjectURL(file)
    upload(file)
  }

  function finish(ok: boolean) {
    status.value = ok ? 'success' : 'error'
    if (ok && photo.value) {
      uploadedAt.value = new Date()
      options.onSuccess?.(photo.value)
    } else if (!ok) {
      photoError.value = 'Upload failed. Please try again.'
    }
  }

  function upload(file: File) {
    status.value = 'uploading'
    progress.value = 0
    photoError.value = ''

    if (!options.uploadUrl) {
      fakeTimer = setInterval(() => {
        progress.value = Math.min(100, progress.value + 10)
        if (progress.value === 100) {
          clearInterval(fakeTimer!)
          fakeTimer = null
          finish(true)
        }
      }, 150)
      return
    }

    const data = new FormData()
    data.append(options.fieldName, file)

    const request = new XMLHttpRequest()
    request.upload.onprogress = (e) => {
      if (e.lengthComputable) progress.value = Math.round((e.loaded / e.total) * 100)
    }
    request.onload = () => finish(request.status >= 200 && request.status < 300)
    request.onerror = () => finish(false)
    request.open('POST', options.uploadUrl)
    request.send(data)
    xhr = request
  }

  function removePhoto() {
    xhr?.abort()
    xhr = null
    if (fakeTimer) clearInterval(fakeTimer)
    fakeTimer = null
    if (preview.value) URL.revokeObjectURL(preview.value)
    photo.value = null
    preview.value = ''
    uploadedAt.value = null
    progress.value = 0
    status.value = 'idle'
    photoError.value = ''
    options.onRemove?.()
  }

  onBeforeUnmount(removePhoto)

  return {
    fileInput, photo, preview, uploadedAt, progress, status, photoError, maxMb,
    openPicker, onFileChange, removePhoto,
  }
}