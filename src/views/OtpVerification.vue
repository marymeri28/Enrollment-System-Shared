<template>
    <div class="relative z-10 mx-auto flex w-full flex-1 items-start justify-center px-3 py-4">
        <div class="w-full max-w-sm rounded-lg border border-white/60 bg-blue-100 p-5 text-center font-serif shadow-lg">
            <h1 class="text-2xl font-bold text-blue-950">OTP Verification</h1>
            <p class="mt-1 text-[11px] text-black">
                Please enter the one-time password (OTP) sent to your email/SMS to complete your verification
            </p>

            <!-- Timer -->
            <div class="mt-4 rounded-lg border border-gray-500 bg-gray-100 py-2 text-sm font-semibold"
                :class="secondsLeft ? 'text-blue-950' : 'text-red-900'">
                {{ secondsLeft ? timerText : 'Code expired' }}
            </div>

            <form @submit.prevent="verify">
                <!-- 6 code boxes -->
                <div class="mt-4 flex justify-center gap-2">
                    <input v-for="(digit, i) in digits" :key="i" :ref="(el) => (boxes[i] = el as HTMLInputElement)"
                        :value="digit" type="text" inputmode="numeric" :autocomplete="i === 0 ? 'one-time-code' : 'off'"
                        :aria-label="`Digit ${i + 1}`" @input="onType($event, i)"
                        @keydown.backspace="onBackspace($event, i)" @paste.prevent="onPaste"
                        @focus="($event.target as HTMLInputElement).select()"
                        class="h-11 w-11 rounded-lg border border-gray-500 bg-gray-100 text-center text-lg font-bold text-blue-950 focus:border-blue-950 focus:outline-2 focus:outline-blue-950" />
                </div>

                <p v-if="error" class="mt-2 text-[11px] text-red-900">{{ error }}</p>

                <p class="mt-1 text-right text-[11px] text-black">
                    Didn't get a code?
                    <button type="button" @click="resend" :disabled="resendIn > 0"
                        class="cursor-pointer font-semibold text-blue-700 hover:underline disabled:cursor-not-allowed disabled:text-gray-500 disabled:no-underline">
                        Resend<span v-if="resendIn"> ({{ resendIn }}s)</span>
                    </button>
                </p>

                <button type="submit" :disabled="code.length < 6 || !secondsLeft"
                    class="mt-3 w-full cursor-pointer rounded-lg border border-gray-500 bg-white/80 py-1.5 text-sm font-semibold text-blue-950 hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white/80">
                    Verify
                </button>
                <button type="button" @click="router.back()"
                    class="mt-2 w-full cursor-pointer rounded-lg border border-gray-500 bg-white/80 py-1.5 text-sm font-semibold text-blue-950 hover:bg-gray-400">
                    Cancel
                </button>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const CODE_LIFETIME = 10 * 60
const RESEND_WAIT = 30

const digits = ref(['', '', '', '', '', ''])
const boxes: HTMLInputElement[] = []
const error = ref('')
const code = computed(() => digits.value.join(''))

const sentAt = ref(Date.now())
const now = ref(Date.now())
let interval: ReturnType<typeof setInterval>

const elapsed = computed(() => Math.max(0, Math.floor((now.value - sentAt.value) / 1000)))
const secondsLeft = computed(() => Math.max(0, CODE_LIFETIME - elapsed.value))
const resendIn = computed(() => Math.max(0, RESEND_WAIT - elapsed.value))
const timerText = computed(() => {
    const m = String(Math.floor(secondsLeft.value / 60)).padStart(2, '0')
    const s = String(secondsLeft.value % 60).padStart(2, '0')
    return `${m}:${s}`
})

onMounted(() => {
    boxes[0]?.focus()
    interval = setInterval(() => (now.value = Date.now()), 500)
})

onUnmounted(() => clearInterval(interval))

function fill(start: number, text: string) {
    const chars = text.slice(0, 6 - start).split('')
    chars.forEach((c, k) => (digits.value[start + k] = c))
    boxes[Math.min(start + chars.length, 5)]?.focus()
}

function onType(e: Event, i: number) {
    const el = e.target as HTMLInputElement
    let typed = el.value.replace(/\D/g, '')
    const old = digits.value[i]
    // typing into a filled box: keep only the new digit
    if (old && typed.length === 2) typed = typed.replace(old, '') || old

    error.value = ''
    if (typed) fill(i, typed)
    else digits.value[i] = ''
    el.value = digits.value[i] ?? '' // removes letters from the box
}

function onBackspace(e: Event, i: number) {
    if (digits.value[i] || i === 0) return
    e.preventDefault()
    digits.value[i - 1] = ''
    boxes[i - 1]?.focus()
}


function onPaste(e: ClipboardEvent) {
    const text = e.clipboardData?.getData('text').replace(/\D/g, '') ?? ''
    if (text) fill(0, text)
}

function resend() {
    // TODO: call your backend to send a new code
    digits.value = ['', '', '', '', '', '']
    error.value = ''
    sentAt.value = now.value = Date.now()
    boxes[0]?.focus()
}


function verify() {
    if (code.value.length < 6 || !secondsLeft.value) return
    sessionStorage.setItem('verified', 'true')
    router.push('/profileentry')
}
</script>