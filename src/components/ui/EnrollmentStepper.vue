<template>
  <div class="relative z-10 w-full max-w-2xl px-3 sm:px-6">
    <Stepper :model-value="current" class="flex w-full items-start gap-2">
      <StepperItem v-for="item in steps" :key="item.step" :step="item.step"
        class="relative flex w-full flex-col items-center justify-center">
        <StepperTrigger>
          <StepperIndicator :class="stateOf(item.step) === 'active' ? 'bg-blue-950 text-white ring-2 ring-amber-400'
            : stateOf(item.step) === 'completed' ? 'bg-amber-400 text-blue-950'
              : 'bg-muted'" class="h-8 w-8">
            <component :is="item.icon" class="h-3.5 w-3.5" />
          </StepperIndicator>
        </StepperTrigger>

        <StepperSeparator v-if="item.step !== steps[steps.length - 1]?.step"
          class="absolute left-[calc(50%+18px)] right-[calc(-50%+8px)] top-4 block h-0.5 shrink-0 rounded-full bg-white/30 group-data-[state=completed]:bg-amber-400" />

        <div class="mt-1.5 flex flex-col items-center text-center font-serif text-white">
          <StepperTitle class="text-xs font-semibold sm:text-sm">{{ item.title }}</StepperTitle>
          <StepperDescription class="hidden text-[11px] text-white/80 sm:block">
            {{ item.description }}
          </StepperDescription>

          <p v-if="stateOf(item.step) === 'completed'" class="mt-0.5 text-[10px] font-semibold text-green-300">
            ✓ Completed{{ progress.completed[item.step] ? ' · ' + formatDate(progress.completed[item.step]) : '' }}
          </p>
          <p v-else-if="stateOf(item.step) === 'active'"
            class="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-amber-300">
            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400"></span>Ongoing
          </p>
          <p v-else class="mt-0.5 text-[11px] text-white/60">Pending</p>
        </div>
      </StepperItem>
    </Stepper>
  </div>
</template>


<script setup lang="ts">
import { UserCheck, UserRoundPlus, FilePlus, Presentation } from '@lucide/vue'
import {
  Stepper, StepperDescription, StepperIndicator, StepperItem,
  StepperSeparator, StepperTitle, StepperTrigger,
} from '@/components/ui/stepper'
import { useEnrollmentProgress } from '@/composables/newEnrollmentProgress'

const props = defineProps<{ current: number }>()

const { progress, formatDate } = useEnrollmentProgress()

function stateOf(step: number): 'completed' | 'active' | 'inactive' {
  if (step < props.current) return 'completed'
  if (step === props.current) return 'active'
  return 'inactive'
}

const steps = [
  { step: 1, title: 'Profile Verification', description: 'Verifies and creates your portal account', icon: UserCheck },
  { step: 2, title: 'Profile Entry', description: 'Basic Student Information', icon: UserRoundPlus },
  { step: 3, title: 'Document Submission', description: 'Submit required documents', icon: FilePlus },
  
]
</script>
