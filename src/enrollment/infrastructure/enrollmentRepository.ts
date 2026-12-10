import type { Enrollee, SectionBase } from '../domain/Enrollment'
import { sampleEnrollees, sampleSections } from './sampleData'

// For now the data comes from sample data.
// Later, only this file changes: it will call the backend instead.
export async function loadEnrollees(): Promise<Enrollee[]> {
  return structuredClone(sampleEnrollees)
}

export async function loadSections(): Promise<SectionBase[]> {
  return structuredClone(sampleSections)
}