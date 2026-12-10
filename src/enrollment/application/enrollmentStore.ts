import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from '@/identity/application/authStore'
import type { Enrollee, Section, DocType } from '../domain/Enrollment'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000'

export const useEnrollmentStore = defineStore('enrollment', () => {
  const auth = useAuthStore()
  const enrollees = ref<Enrollee[]>([])
  const sections = ref<Section[]>([])
  const loaded = ref(false)

  async function load() {
    if (!auth.user?.token) return

    const res = await fetch(`${API_URL}/api/students`, {
      headers: {
        Authorization: `Bearer ${auth.user.token}`,
      },
    })

    if (res.ok) {
      const data = await res.json()
      enrollees.value = data.enrollees ?? []
      sections.value = data.sections ?? []
    }
    loaded.value = true
  }

  async function setDoc(id: number, doc: DocType, value: boolean) {
    const res = await fetch(`${API_URL}/api/students/${id}/docs`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.user?.token}`,
      },
      body: JSON.stringify({ doc, value }),
    })

    if (res.ok) {
      const { enrollee } = await res.json()
      const idx = enrollees.value.findIndex((e) => e.id === id)
      if (idx !== -1) enrollees.value[idx] = enrollee
    }
  }

  async function loadOne(id: number) {
    if(!auth.user?.token) 
      return

    const res = await fetch(`${API_URL}/api/students/${id}`, {
      headers: {
        Authorization: `Bearer ${auth.user.token}`,
      },
    })

    if (res.ok) {
      const data = await res.json()
      sections.value = data.sections ?? []
      if(data.enrollee) {
      const idx = enrollees.value.findIndex((e) => e.id === data.enrollee.id)
      if (idx !== -1) enrollees.value[idx] = data.enrollee
      else enrollees.value.push(data.enrollee)
    }
  }
  loaded.value = true
}


  async function assignSection(id: number, sectionId: number) {
    const res = await fetch(`${API_URL}/api/students/${id}/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.user?.token}`,
      },
      body: JSON.stringify({ sectionId }),
    })

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to assign section')
    }

    await load() // Refresh enrollees and live section "taken" counts
  }

  return { enrollees, sections, loaded, load, setDoc, assignSection, loadOne }
})
