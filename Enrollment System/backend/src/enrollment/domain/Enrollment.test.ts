import { expect, test } from 'bun:test'
import { DomainError } from '../../shared/domain/DomainError'
import { 
    assignSection, 
    isValidLrn,
    isComplete,
    newEnrollee,
    sectionFor,
    missingDocs,
    registerEnrollee,
    type Section,
} from './Enrollment'

const section = (over: Partial<Section> = {}): Section => ({
    id: 1,
    name: 'TVL 3-11',
    strand: 'TECHPRO',
    grade: 11,
    taken: 10,
    capacity: 40,
    ...over,
})

const learner = () => 
    newEnrollee({
        id: 1,
        lrn: '120002150523',
        name: 'Mary Krisnelle Agus',
        strand: 'TECHPRO',
        grade: 11, 
})

test('a new enrollee starts pending, with no section and no documents', () => {
    const e = learner()
    expect(e.status).toBe('pending')
    expect(e.sectionId).toBeNull()
    expect(e.name).toBe('Mary Krisnelle Agus')
    expect(missingDocs(e)).toBe(3)
    expect(isComplete(e)).toBe(false)
})

test('The LRN must be 12 digits', () => {
    expect(isValidLrn('120002150523')).toBe(true)
    expect(isValidLrn('12000215052')).toBe(false)
    expect(isValidLrn('12000215052a')).toBe(false)
    expect(() => newEnrollee({ id: 1, lrn: '120', name: 'A', strand: 'TECHPRO', grade: 11})).toThrow(DomainError)
})

test('assigning a matching section enrolls the students and take one slot', () => {
    const result = assignSection(learner(), section({ taken: 10}))
    expect(result.enrollee.status).toBe('enrolled')
    expect(result.enrollee.sectionId).toBe(1)
    expect(result.section.taken).toBe(11)
})

test('assigning does not change the originals', () => {
  const e = learner()
  const s = section()
  assignSection(e, s)
  expect(e.status).toBe('pending')
  expect(s.taken).toBe(10)
})

test('a full section is refused', () => {
  expect(() => assignSection(learner(), section({ taken: 40 }))).toThrow(DomainError)
})

test('a section from another strand or grade is refused', () => {
  expect(() => assignSection(learner(), section({ strand: 'ABM' }))).toThrow(DomainError)
  expect(() => assignSection(learner(), section({ grade: 12 }))).toThrow(DomainError)
})

test('an enrolled learner cannot be assigned again', () => {
  const { enrollee } = assignSection(learner(), section())
  expect(() => assignSection(enrollee, section({ id: 2 }))).toThrow(DomainError)
})

test('sectionFor lists only sections that match the strand and grade', () => {
  const list = [
    section({ id: 1 }),
    section({ id: 2, strand: 'ABM' }),
    section({ id: 3, grade: 12 }),
  ]
  expect(sectionFor(learner(), list).map((s) => s.id)).toEqual([1])
})

test('documents: complete only when all three are submitted', () => {
  const e = learner()
  e.docs.form_137 = true
  expect(missingDocs(e)).toBe(2)
  e.docs.good_moral = true
  e.docs.psa = true
  expect(isComplete(e)).toBe(true)
})

test('registering gives the next free id', () => {
    const existing = [learner()]
    const added = registerEnrollee(existing, { lrn: '120001209123', name: 'Harris Tagsa', strand: 'ABM', grade: 11})
    expect(added.id).toBe(2)    
    expect(added.status).toBe('pending')
})

test('The same LRN cannot be registered twice', () => {
  const first = learner()
  const existing = [first]
  expect(() =>
    registerEnrollee(existing, { lrn: first.lrn, name: 'Someone else', strand: 'ABM', grade: 11 }),
  ).toThrow(DomainError)
})