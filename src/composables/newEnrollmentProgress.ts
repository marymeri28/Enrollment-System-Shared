import { ref } from 'vue'

const KEY = 'enrollment-progress'

interface Progress {
  current: number
  completed: Record<number, string>
}

function load(): Progress {
  const fallback: Progress = { current: 1, completed: {} }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fallback

    const parsed = JSON.parse(raw)
    return {
      current: typeof parsed.current === 'number' ? parsed.current : 1,
      completed: parsed.completed ?? {},
    }
  } catch {
    return fallback
  }
}

const progress = ref<Progress>(load())

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress.value))
  } catch {

  }
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function useEnrollmentProgress() {
  function completeStep(step: number) {
    progress.value.completed[step] = new Date().toISOString()
    progress.value.current = step + 1
    save()
  }

  function reset() {
    progress.value = { current: 1, completed: {} }
    save()
  }

  return { progress, completeStep, reset, formatDate }
}