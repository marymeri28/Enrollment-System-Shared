<template>
  <div class="h-dvh overflow-hidden pb-3">
  <div class="relative flex h-full w-full flex-col items-center select-none">
      <img src="@/assets2/school.jpeg" alt="Background"
        class="fixed inset-0 h-full w-full scale-110 object-cover blur-sm" />
      <div class="fixed inset-0 bg-black/80"></div>

      <header class="relative z-20 mb-4 flex shrink-0 items-center justify-center gap-2 pt-3">
        <img src="@/assets2/division.png" alt="deped seal" class="h-8 w-8 object-contain sm:h-12 sm:w-12" />
        <img src="@/assets2/mccnhslogo-Photoroom.png" alt="mccnhslogo"
          class="h-16 w-16 object-contain sm:h-24 sm:w-24" />
        <img src="@/assets2/kagawaran.png" alt="school seal" class="h-7 w-7 object-contain sm:h-11 sm:w-11" />
      </header>

      <EnrollmentStepper :current="step" />

      <!-- each page renders here -->
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import EnrollmentStepper from '@/components/ui/EnrollmentStepper.vue'

const route = useRoute()
const step = computed(() => Number(route.meta.step ?? 1))
</script>