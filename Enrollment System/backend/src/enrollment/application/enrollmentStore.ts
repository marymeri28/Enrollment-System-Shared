import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { DomainError } from '../../shared/domain/DomainError'
import { 
    assignSection as assignSectionRule,
    registerEnrollee,
    type DocType,
    type Enrollee,
    type Grade,
    type Section,
    type SectionBase,
} from '../domain/Enrollment'
import { loadEnrollees, loadSections } from '../infrastructure/enrollmentRepository'

export const useEnrollmentStore = defineStore('enrollment', () => {
    const enrollees = ref<Enrollee[]>([]) 
    const sectionBase = ref<SectionBase[]>([])
    const loaded = ref(false)

const sections = computed<Section[]>(() => 
    sectionBase.value.map((s) => ({
        ...s,
        taken: enrollees.value.filter((e) => 
            e.status === 'enrolled' && e.sectionId === s.id).length,
    })),
)

const pending = computed(() => 
    enrollees.value.filter((e) => e.status === 'pending' )
) 

async function load() {
    if(loaded.value) return
    const [people, secs ] = await Promise.all([loadEnrollees(), loadSections()])
    enrollees.value = people
    sectionBase.value = secs
    loaded.value = true
}

function addEnrollee(input: { lrn: string, name: string, strand: string, grade: Grade}) {
    const enrollee = registerEnrollee(enrollees.value, input)
    enrollees.value.push(enrollee)
    return enrollee
}

function assignSection(enrolleeId: number, sectionId: number) {
  const index = enrollees.value.findIndex((e) => e.id === enrolleeId)
  const current = enrollees.value[index]
  const section = sections.value.find((s) => s.id === sectionId)
  if (!current || !section) throw new DomainError('Learner or section not found')

  const result = assignSectionRule(current, section)
  enrollees.value[index] = result.enrollee
  return result.enrollee
}

function setDoc(enrolleeId: number, doc: DocType, submitted: boolean) {
    const enrollee = enrollees.value.find((e) => e.id === enrolleeId)
    if(!enrollee) throw new DomainError('Learner not found') 
    enrollee.docs[doc] = submitted
}

return { enrollees, sections, pending, load, addEnrollee, assignSection, setDoc }

})