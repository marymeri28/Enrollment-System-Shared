<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Clock, Clock3, FileWarning } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEnrollmentStore } from '@/enrollment/application/enrollmentStore'
import { missingDocs } from '@/enrollment/domain/Enrollment'

const store = useEnrollmentStore()

const pendingCounts = computed(() =>
  store.enrollees.filter((e) => e.status === 'pending').length
)

const incompleteCounts = computed(() =>
  store.enrollees.filter(
    (e) => (e.status === 'pending' || e.status === 'enrolled') && missingDocs(e) > 0
  ).length
)

const stats = computed(() => [
  { label: 'Pending', value: pendingCounts.value, icon: Clock },
  { label: 'Incomplete documents', value: incompleteCounts.value, icon: FileWarning },
])

const recent = computed(() =>
  [...store.enrollees].sort((a, b) => b.id - a.id).slice(0, 5)
)

const percent = (taken: number, capacity: number) =>
  capacity > 0 ? Math.min(100, Math.round((taken / capacity) * 100)) : 0

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const now = ref(new Date())
let timer: ReturnType<typeof setInterval>

onMounted(() => {
  store.load()
  timer = setInterval(() => (now.value = new Date()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const time = computed(() =>
  now.value.toLocaleTimeString('en-PH', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
)

const date = computed(() =>
  now.value.toLocaleDateString('en-PH', {
    timeZone: 'Asia/Manila',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
)
</script>

<template>
  <div class="space-y-6 p-6 select-none">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p class="text-sm text-muted-foreground">S.Y 2026-2027</p>
      </div>
      <Card class="w-fit shrink-0 py-0 shadow-xs">
        <CardContent class="flex items-center gap-3 px-4 py-2.5">
          <Clock3 class="size-5 text-muted-foreground" />
          <div class="leading-tight">
            <p class="text-sm font-semibold tabular-nums">{{ time }}</p>
            <p class="text-xs text-muted-foreground">{{ date }}</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <Card v-for="s in stats" :key="s.label">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">{{ s.label }}</CardTitle>
          <component :is="s.icon" class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <p class="text-3xl font-bold">{{ s.value }}</p>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Recent Pre-Registrations</CardTitle>
        </CardHeader>
        <CardContent class="space-y-3">
          <div v-for="r in recent" :key="r.id" class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium">{{ r.name }}</p>
              <p class="text-sm text-muted-foreground">{{ r.strand }} - Grade {{ r.grade }}</p>
            </div>
            <Badge v-if="r.status" variant="outline" class="rounded-full px-2.5 py-0.5 text-xs font-medium">
              {{ capitalize(r.status) }}
            </Badge>
          </div>
          <p v-if="!recent.length" class="py-4 text-center text-sm text-muted-foreground">
            No pre-registration yet.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Section slot</CardTitle>
        </CardHeader>
        <CardContent class="space-y-2">
          <div v-for="s in store.sections" :key="s.id" class="space-y-1.5">
            <div class="flex justify-between text-sm">
              <span class="font-medium">{{ s.name }}</span>
              <span class="text-muted-foreground">
                {{ s.taken }} / {{ s.capacity }}
                <span v-if="s.taken >= s.capacity" class="font-medium text-destructive">
                  Full
                </span>
              </span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-muted">
              <div
                class="h-full rounded-full"
                :class="s.taken >= s.capacity ? 'bg-destructive' : 'bg-primary'"
                :style="{ width: percent(s.taken, s.capacity) + '%' }"
              />
            </div>
          </div>
          <p v-if="!store.sections.length" class="py-4 text-center text-sm text-muted-foreground">
            No sections yet.
          </p>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
