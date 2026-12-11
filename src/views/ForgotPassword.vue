
<template>
  <div class="flex min-h-dvh items-center justify-center bg-slate-300 p-4 font-serif">
    <form class="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-blue-100 p-5 shadow-lg"
      @submit.prevent="step === 1 ? sendCode() : save()">
      <h1 class="text-xl font-bold text-blue-950">Forgot Password</h1>

      <input v-if="step === 1" v-model.trim="email" type="email" placeholder="Enter your email"
        class="rounded-md border border-gray-400 bg-white p-2 text-sm" />

      <template v-else>
        <p class="text-xs">If an account exists for {{ email }}, a code was sent.</p>
        <input v-model.trim="code" inputmode="numeric" maxlength="6" placeholder="6-digit code"
          class="rounded-md border border-gray-400 bg-white p-2 text-sm" />
        <input v-model="password" type="password" autocomplete="new-password" placeholder="New password"
          class="rounded-md border border-gray-400 bg-white p-2 text-sm" />
        <input v-model="confirmPassword" type="password" autocomplete="new-password" placeholder="Confirm password"
          class="rounded-md border border-gray-400 bg-white p-2 text-sm" />
      </template>

      <p v-if="error" class="text-xs text-red-900">{{ error }}</p>

      <button type="submit" class="cursor-pointer rounded-lg bg-blue-950 py-2 text-sm font-semibold text-white">
        {{ step === 1 ? 'Send Code' : 'Change Password' }}
      </button>
      <RouterLink to="/" class="text-center text-xs text-blue-950 hover:underline">Back to login</RouterLink>
    </form>
  </div>
</template>


<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { sendResetCode, resetPassword } from '@/services/auth'

const router = useRouter()
const step = ref(1)
const email = ref('')
const code = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')

async function sendCode() {
  error.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) return (error.value = 'Enter a valid e-mail')
  const res = await sendResetCode(email.value)
  if (res.ok) step.value = 2
  else error.value = 'Could not send the code. Please try again later.'
}

async function save() {
  error.value = ''
  if (code.value.length !== 6) return (error.value = 'Enter the 6-digit code')
  if (password.value.length < 8) return (error.value = 'Use at least 8 characters')
  if (password.value !== confirmPassword.value) return (error.value = 'Passwords do not match')

  const res = await resetPassword(email.value, code.value, password.value)
  if (!res.ok) return (error.value = 'Incorrect or expired code')
  alert('Password changed. Please log in.')
  router.push('/')
}
</script>