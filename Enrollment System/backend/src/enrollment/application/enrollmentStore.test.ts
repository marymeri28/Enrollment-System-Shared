import { beforeEach, expect, test } from 'bun:test'
import { createPinia, setActivePinia } from 'pinia'
import { DomainError } from '../../shared/domain/DomainError'
import { useEnrollmentStore } from './enrollmentStore'

beforeEach(() => setActivePinia(createPinia()))

async function freshStore() {
  const store = useEnrollmentStore()
  await store.load()
  return store
}

const taken = (store: Awaited<ReturnType<typeof freshStore>>, name: string) =>
  store.sections.find((s) => s.name === name)!.taken

test('loads the sample learners and sections', async () => {
  const store = await freshStore()
  expect(store.enrollees.length).toBe(10)
  expect(store.pending.length).toBe(4)
  expect(store.sections.length).toBe(6)
})

test('slots taken are counted from the enrolled learners', async () => {
  const store = await freshStore()
  expect(taken(store, 'STEM 11-A')).toBe(1)
  expect(taken(store, 'STEM 11-B')).toBe(2) // full on purpose
})

test('assigning a section enrolls the learner and the slot count goes up', async () => {
  const store = await freshStore()
  store.assignSection(5, 1) // Liza -> STEM 11-A
  expect(store.enrollees.find((e) => e.id === 5)!.status).toBe('enrolled')
  expect(taken(store, 'STEM 11-A')).toBe(2)
  expect(store.pending.length).toBe(3)
})

test('a full section is refused and the learner stays pending', async () => {
  const store = await freshStore()
  expect(() => store.assignSection(6, 2)).toThrow(DomainError) // Paolo -> STEM 11-B (full)
  expect(store.enrollees.find((e) => e.id === 6)!.status).toBe('pending')
})

test('a new enrollee shows up in the pending list', async () => {
  const store = await freshStore()
  store.addEnrollee({ lrn: '999999999999', name: 'Test Learner', strand: 'GAS', grade: 12 })
  expect(store.pending.length).toBe(5)
  expect(store.enrollees.length).toBe(11)
})

test('the same LRN cannot be added twice', async () => {
  const store = await freshStore()
  expect(() =>
    store.addEnrollee({ lrn: '123456789012', name: 'Copy Cat', strand: 'STEM', grade: 11 }),
  ).toThrow(DomainError)
})

test('ticking a document updates the learner', async () => {
  const store = await freshStore()
  store.setDoc(5, 'form_137', true)
  expect(store.enrollees.find((e) => e.id === 5)!.docs.form_137).toBe(true)
})