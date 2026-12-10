import type { DocType, Enrollee, EnrollmentStatus, Grade, SectionBase } from '../domain/Enrollment'

// STEM 11-B holds only 2 learners on purpose, so you can see a full section.
export const sampleSections: SectionBase[] = []

const all: DocType[] = ['form_137', 'good_moral', 'psa']

function docs(submitted: DocType[]): Record<DocType, boolean> {
  return {
    form_137: submitted.includes('form_137'),
    good_moral: submitted.includes('good_moral'),
    psa: submitted.includes('psa'),
  }
}

function learner(
  id: number, lrn: string, name: string, strand: string, grade: Grade,
  status: EnrollmentStatus, sectionId: number | null, submitted: DocType[],
): Enrollee {
  return { id, lrn, name, strand, grade, status, sectionId, docs: docs(submitted) }
}

export const sampleEnrollees: Enrollee[] = []