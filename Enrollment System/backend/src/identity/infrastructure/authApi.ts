import type { Role } from '../domain/Role'

export interface SessionUser {
  id: number
  name: string
  email: string
  role: Role
  token: string
  learnersId?: number | null
  teacherCode?: string | null
}

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000'

async function handleAuthResponse(res: Response, fallbackError: string): Promise<SessionUser> {
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}

  if (!res.ok) {
    throw new Error(data.message || `${fallbackError} (${res.status})`)
  }

  return {
    id: data.user.id,
    name: data.user.name,
    email: data.user.email,
    role: data.user.role,
    token: data.token,
    learnersId: data.user.learnersId ?? null,
    teacherCode: data.user.teacherCode ?? null,
  }
}

export async function loginRequest(email: string, password: string): Promise<SessionUser> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return handleAuthResponse(res, 'Login failed')
}

export async function registerRequest(
  name: string,
  email: string,
  password: string,
  role: Role = 'student',
  teacherRegCode?: string
): Promise<SessionUser> {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role, teacherRegCode }),
  })

  return handleAuthResponse(res, 'Registration failed')
}
