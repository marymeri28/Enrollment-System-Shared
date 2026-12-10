import { error } from 'node:console'
import { DomainError } from '../../shared/domain/DomainError'

export type Grade = 11 | 12
export type EnrollmentStatus = 'pending' | 'dropped' | 'enrolled' | 'transferred' 
export type DocType = 'form_137' | 'psa' | 'good_moral'
export type SectionBase = Omit<Section, 'taken'>

export const DOC_TYPE: { key: DocType, label: string }[] = [
    { key: 'form_137', label: 'Form 137' },
    { key: 'psa', label: 'PSA' },
    { key: 'good_moral', label: 'Good moral'},
] 

export interface Section {
    id: number
    name: string
    strand: string
    grade: Grade
    taken: number
    capacity: number
}

export interface Enrollee {
    id: number
    lrn: string
    name: string
    strand: string 
    grade: Grade
    status: EnrollmentStatus 
    sectionId: number | null
    docs: Record<DocType, boolean>
}

// the rules 

export const isValidLrn = (lrn: string) => /^\d{12}$/.test(lrn)
export const isFull = (section: Section) => section.taken >= section.capacity
export const missingDocs = (e: Enrollee) => DOC_TYPE.filter((d) => !e.docs[d.key]).length
export const isComplete = (e: Enrollee) => missingDocs(e) === 0

// only section that match students strands

export const sectionFor = (e: Enrollee, sections: Section[]) =>
    sections.filter((s) => s.strand === e.strand && s.grade === e.grade)

export function newEnrollee(input: {
    id: number
    lrn: string
    name: string 
    strand: string 
    grade: Grade
}): Enrollee {
    if(!isValidLrn(input.lrn)) throw new Error('LRN must be exactly 12 digits')
    if(!input.name.trim()) throw new Error('Enter the learner name')

    return {
        ...input,
        name: input.name.trim(),
        status: 'pending',
        sectionId: null,
        docs: { form_137: false, psa: false, good_moral: false},
    }
}

// enrolls a pending students in a section. returns new copies, never edits the original
    
export function assignSection(e: Enrollee, section: Section): { enrollee: Enrollee; section: Section } {
    if(e.status !== 'pending') {
        throw new Error('This student is already processed')
    }
    if(section.strand !== e.strand || section.grade !== e.grade) {
        throw new Error ('This section does not match the students level and strand')
    }
    if(isFull(section)) {
        throw new Error(`${section.name} is already full`)
    }

    return {
        enrollee: { ...e, status: 'enrolled', sectionId: section.id }, 
        section: { ...section, taken: section.taken + 1 },
    }
}

export function registerEnrollee(
    existing: Enrollee[],
    input: { lrn: string; name: string; strand: string; grade: Grade
    },
): Enrollee {
    if(existing.some((e) => e.lrn === input.lrn)) {
        throw new Error('This LRN is already registered')
    }
    const id = Math.max(0, ...existing.map((e) => e.id)) + 1
    return newEnrollee({
        id, ...input,
    });
}