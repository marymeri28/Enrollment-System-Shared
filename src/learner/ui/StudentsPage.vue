<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronLeft, ChevronRight, Search } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { useEnrollmentStore } from '@/enrollment/application/enrollmentStore'
import { missingDocs, type Enrollee } from '@/enrollment/domain/Enrollment'

const store = useEnrollmentStore()
onMounted(() => store.load())

const strand = ['STEM', 'BE', 'ASSH', 'TECHPRO']
const status = ['Pending', 'Enrolled', 'Dropped']

// Filters and 10-per-page pagination
const search = ref('')
const strandFilter = ref('all')
const statusFilter = ref('all')
const onlyMissing = ref(false)
const page = ref(1)
const pageSize = 10

const isOpen = (e: Enrollee) => e.status === 'pending' || e.status === 'enrolled'

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.enrollees
    .filter((e) => {
      const matchesSearch = !q || e.name.toLowerCase().includes(q) || e.lrn.includes(q)
      const matchesStrand = strandFilter.value === 'all' || e.strand === strandFilter.value
      const matchesStatus = statusFilter.value === 'all' || e.status === statusFilter.value.toLowerCase()
      const matchesDocs = !onlyMissing.value || (isOpen(e) && missingDocs(e) > 0)
      return matchesSearch && matchesStrand && matchesStatus && matchesDocs
    })
    .sort((a, b) => a.name.localeCompare(b.name))
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))

const visible = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

watch([search, strandFilter, statusFilter, onlyMissing], () => (page.value = 1))

const sectionName = computed(() => new Map(store.sections.map((s) => [s.id, s.name])))
const sectionOf = (e: Enrollee) => (e.sectionId === null ? '-' : (sectionName.value.get(e.sectionId) ?? '-'))

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const statusVariant = (status: string) =>
  status === 'enrolled' ? 'default' : status === 'pending' ? 'secondary' : 'outline'
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Students</h2>
        <p class="text-sm text-muted-foreground">
          Showing {{ filtered.length }} total learner(s)
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <div class="relative">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input v-model="search" placeholder="Search name or LRN" class="w-58 pl-8" />
        </div>

        <Select :model-value="strandFilter" @update:model-value="(v) => (strandFilter = String(v))">
          <SelectTrigger class="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Strands</SelectItem>
            <SelectItem v-for="s in strand" :key="s" :value="s">
              {{ s }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select :model-value="statusFilter" @update:model-value="(v) => (statusFilter = String(v))">
          <SelectTrigger class="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem v-for="s in status" :key="s" :value="s">
              {{ s }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <Button
        size="sm"
        class="rounded-full cursor-pointer"
        :variant="onlyMissing ? 'default' : 'outline'"
        @click="onlyMissing = !onlyMissing"
      >
        Missing documents only
      </Button>
    </div>

    <Card>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>LRN</TableHead>
              <TableHead>Strand</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Sections</TableHead>
              <TableHead>Documents</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="s in visible" :key="s.id">
              <TableCell>
                <RouterLink :to="`/students/${s.id}`" class="font-medium hover:underline">
                  {{ s.name }}
                </RouterLink>
              </TableCell>
              <TableCell class="font-mono text-xs text-foreground">
                {{ s.lrn || '—' }}
              </TableCell>
              <TableCell>{{ s.strand }}</TableCell>
              <TableCell>{{ s.grade }}</TableCell>
              <TableCell>{{ sectionOf(s) }}</TableCell>
              <TableCell>
                <span v-if="!isOpen(s)" class="text-muted-foreground">-</span>
                <Badge v-else :variant="missingDocs(s) === 0 ? 'default' : 'secondary'">
                  {{ missingDocs(s) === 0 ? 'complete' : missingDocs(s) + ' missing' }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :variant="statusVariant(s.status)">
                  {{ capitalize(s.status) }}
                </Badge>
              </TableCell>
            </TableRow>

            <TableRow v-if="!visible.length">
              <TableCell colspan="7" class="py-10 text-center text-sm text-muted-foreground">
                No students found.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- Bottom Pagination Bar (10 students per page) -->
        <div
          v-if="filtered.length > 0"
          class="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:text-sm"
        >
          <span>
            Showing
            <strong class="text-foreground">{{ (page - 1) * pageSize + 1 }}</strong>–<strong class="text-foreground">{{ Math.min(page * pageSize, filtered.length) }}</strong>
            of <strong class="text-foreground">{{ filtered.length }}</strong> students
          </span>

          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="page <= 1"
              class="cursor-pointer"
              @click="page--"
            >
              <ChevronLeft class="mr-1 size-4" />
              Previous
            </Button>

            <span class="px-1 font-medium text-foreground">
              Page {{ page }} of {{ totalPages }}
            </span>

            <Button
              variant="outline"
              size="sm"
              :disabled="page >= totalPages"
              class="cursor-pointer"
              @click="page++"
            >
              Next
              <ChevronRight class="ml-1 size-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
