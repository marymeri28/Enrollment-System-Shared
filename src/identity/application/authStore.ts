import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Role } from '../domain/Role'
import { loginRequest, registerRequest, type SessionUser } from '../infrastructure/authApi'

const KEY = 'session'
const ROLES: Role[] = ['student', 'admin', 'teacher']

function isSessionUser(value: unknown): value is SessionUser {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.name === 'string' && typeof v.email === 'string' && ROLES.includes(v.role as Role)
}

function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data: unknown = JSON.parse(raw)
    return isSessionUser(data) ? data : null
  } catch {
    return null
  }
}

function saveSession(user: SessionUser) {
  try {
    localStorage.setItem(KEY, JSON.stringify(user))
  } catch {
    // no browser storage
  }
}

function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // no browser storage
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<SessionUser | null>(loadSession())

  const role = computed<Role | null>(() => user.value?.role ?? null)
  const isLoggedIn = computed(() => user.value !== null)
  const isStaff = computed(() => role.value === 'admin')

  async function login(email: string, password: string) {
    const session = await loginRequest(email, password)
    user.value = session
    saveSession(session)
  }

  async function register(name: string, email: string, password: string, role: Role ='student') {
    const session = await registerRequest(name, email, password, role)
    user.value = session
    saveSession(session)
  }

  function logout() {
    user.value = null
    clearSession()
  }

  return { user, role, isLoggedIn, isStaff, login, register, logout }
})
